import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { IpcClient } from "@/ipc/ipc_client";
import { showSuccess, showError } from "@/lib/toast";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";

export function McpIntegration() {
  const [isMcpServerRunning, setIsMcpServerRunning] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const handleToggleMcpServer = async (checked: boolean) => {
    setIsToggling(true);
    try {
      const ipcClient = IpcClient.getInstance();
      if (checked) {
        await ipcClient.startMcpServer();
        showSuccess("MCP server started");
        setIsMcpServerRunning(true);
      } else {
        await ipcClient.stopMcpServer();
        showSuccess("MCP server stopped");
        setIsMcpServerRunning(false);
      }
    } catch (err: any) {
      showError(
        err.message || "An error occurred while managing the MCP server",
      );
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          MCP Server
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Enable the built-in MCP server to connect to other tools.
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="mcp-server-switch"
          checked={isMcpServerRunning}
          onCheckedChange={handleToggleMcpServer}
          disabled={isToggling}
        />
        <Label htmlFor="mcp-server-switch">
          {isMcpServerRunning ? "Running" : "Stopped"}
        </Label>
      </div>
    </div>
  );
}
