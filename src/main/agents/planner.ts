import type { OrchestratorToPlannerEnvelope, PlannerResult } from "@shared/types";

export class PlannerAgent {
  async plan(envelope: OrchestratorToPlannerEnvelope): Promise<PlannerResult> {
    return {
      strategy_id: envelope.strategy_id,
      status: "needs_input",
      summary: "Planner scaffold only. Task decomposition will land in Phase 1."
    };
  }
}
