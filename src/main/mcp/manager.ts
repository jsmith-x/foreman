import type { MCPServerConfig } from "@shared/types";

export class MCPManager {
  private readonly servers = new Map<string, MCPServerConfig>();

  async connect(server: MCPServerConfig) {
    this.servers.set(server.id, server);
  }

  disconnect(serverId: string) {
    this.servers.delete(serverId);
  }

  listTools() {
    return [];
  }
}
