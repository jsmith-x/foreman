import type { ExecutorResult, PlannerToExecutorEnvelope } from "@shared/types";

export class ExecutorAgent {
  async execute(envelope: PlannerToExecutorEnvelope): Promise<ExecutorResult> {
    return {
      task_id: envelope.task_id,
      idempotency_key: envelope.task_id,
      status: "failed",
      summary: "Executor scaffold only. Task execution will land in Phase 1."
    };
  }
}
