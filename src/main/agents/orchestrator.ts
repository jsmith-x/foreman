import { randomUUID } from "node:crypto";
import type { AppStateSnapshot, Saga } from "@shared/types";

export class OrchestratorAgent {
  async respond(message: string, state: AppStateSnapshot): Promise<{ message: string; sagas: Saga[] }> {
    const now = new Date().toISOString();
    const sagaId = `strategy-${message.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 32) || "request"}`;
    const saga: Saga = {
      id: sagaId,
      strategyName: this.toTitle(message),
      status: "planning",
      branchName: `saga/${sagaId}`,
      health: "active",
      summary:
        "Scaffold mode is active. The runtime can capture intent, seed strategy cards, and keep the UI synchronized while the deeper agent loop is built next.",
      attempt: 1,
      acceptanceCriteria: [
        {
          description: "The request is captured as a visible strategy card",
          verification: "Renderer receives a synced saga snapshot"
        }
      ],
      updatedAt: now,
      dryRun: state.dryRunGlobal
    };

    return {
      message:
        "Request captured. Foreman is still in scaffold mode, so I created a planning card and kept the interaction in dry run. Phase 1 will replace this stub with real strategy decomposition and planner delegation.",
      sagas: [saga]
    };
  }

  private toTitle(message: string) {
    const text = message.trim();

    if (!text) {
      return `Strategy ${randomUUID().slice(0, 8)}`;
    }

    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
