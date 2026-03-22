import type { ConfigProfile } from "@shared/types";

export function MCPTab({ profile }: { profile: ConfigProfile }) {
  return (
    <div className="panel-soft p-5">
      <div className="text-xs uppercase tracking-[0.18em] text-mist">MCP Access</div>
      <div className="mt-4 rounded-2xl border border-dashed border-line/60 px-4 py-8 text-sm text-mist">
        {profile.mcpServers.length === 0
          ? "No MCP servers are configured yet. Phase 5 will add connection management and tier-scoped tool access."
          : `${profile.mcpServers.length} MCP servers configured.`}
      </div>
    </div>
  );
}
