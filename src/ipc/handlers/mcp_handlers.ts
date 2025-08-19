import { ipcMain, IpcMainInvokeEvent } from "electron";
import { readSettings, writeSettings } from "../../main/settings";
import log from "electron-log";
import { createLoggedHandler } from "./safe_handle";
import { spawn } from "child_process";
import * as path from "path";

const logger = log.scope("mcp_handlers");
const handle = createLoggedHandler(logger);

let mcpServerProcess: ReturnType<typeof spawn> | null = null;

async function handleStartMcpServer(): Promise<void> {
  logger.info("Starting MCP server...");

  if (mcpServerProcess) {
    logger.warn("MCP server is already running.");
    return;
  }

  const settings = readSettings();
  const mcpServerPath = path.join(
    __dirname,
    "../../../../node_modules/@vercel/sdk/bin/mcp-server.js",
  );

  logger.info(`MCP server path: ${mcpServerPath}`);

  try {
    mcpServerProcess = spawn("node", [mcpServerPath], {
      stdio: "pipe",
    });

    mcpServerProcess.stdout.on("data", (data) => {
      logger.log(`MCP Server: ${data}`);
    });

    mcpServerProcess.stderr.on("data", (data) => {
      logger.error(`MCP Server Error: ${data}`);
    });

    mcpServerProcess.on("close", (code) => {
      logger.log(`MCP server process exited with code ${code}`);
      mcpServerProcess = null;
    });

    logger.info("MCP server started.");
  } catch (error: any) {
    logger.error("Failed to start MCP server:", error);
    throw new Error(`Failed to start MCP server: ${error.message}`);
  }
}

async function handleStopMcpServer(): Promise<void> {
  logger.info("Stopping MCP server...");

  if (!mcpServerProcess) {
    logger.warn("MCP server is not running.");
    return;
  }

  try {
    mcpServerProcess.kill();
    mcpServerProcess = null;
    logger.info("MCP server stopped.");
  } catch (error: any) {
    logger.error("Failed to stop MCP server:", error);
    throw new Error(`Failed to stop MCP server: ${error.message}`);
  }
}

export function registerMcpHandlers() {
  handle("mcp:start-server", handleStartMcpServer);
  handle("mcp:stop-server", handleStopMcpServer);
}
