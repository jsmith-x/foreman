import type { AgentTier, ToolAccessRules } from "@shared/types";

export function isToolAllowed(toolName: string, tier: AgentTier, accessRules: ToolAccessRules) {
  const allowed = accessRules[toolName];

  if (!allowed) {
    return true;
  }

  return allowed.includes(tier);
}
