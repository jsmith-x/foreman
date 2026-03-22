import type { AppStateSnapshot, ConfigProfile, SagaStatus } from "./types";

export const DEFAULT_PROFILE: ConfigProfile = {
  name: "Default",
  orchestratorModel: "anthropic:claude-opus-4-6",
  plannerModel: "anthropic:claude-sonnet-4-6",
  executorModel: "anthropic:claude-haiku-4-5",
  executorRetryLimit: 5,
  plannerRetryLimit: 2,
  dryRun: true,
  mcpServers: [],
  toolAccessRules: {}
};

export const SAGA_COLUMNS: { key: SagaStatus; label: string }[] = [
  { key: "planning", label: "Planning" },
  { key: "executing", label: "Executing" },
  { key: "validating", label: "Validating" },
  { key: "needs_input", label: "Needs Input" },
  { key: "complete", label: "Complete" },
  { key: "failed", label: "Failed" },
  { key: "paused", label: "Paused" },
  { key: "compensating", label: "Compensating" }
];

export const EMPTY_STATE: AppStateSnapshot = {
  session: null,
  projectPath: null,
  sagas: [],
  tasks: {},
  messages: [
    {
      id: "boot-message",
      role: "orchestrator",
      content:
        "Foreman scaffold is live. The UI shell, preload bridge, and dry-run runtime are in place. Start a session or send a message to seed strategy cards.",
      createdAt: new Date().toISOString()
    }
  ],
  pendingQuestion: null,
  designArtifacts: [
    {
      id: "artifact-architecture",
      title: "System Architecture",
      kind: "architecture",
      body:
        "Orchestrator -> Planner -> Executor, with shared typed envelopes, SQLite persistence, and a renderer that reflects the live runtime state.",
      updatedAt: new Date().toISOString()
    }
  ],
  fileLocks: [],
  pendingApprovals: [],
  metrics: {
    totalTokensIn: 0,
    totalTokensOut: 0,
    costUsd: 0
  },
  activeProfile: DEFAULT_PROFILE,
  dryRunGlobal: true,
  providerStatus: []
};
