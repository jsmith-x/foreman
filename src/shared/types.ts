export type AgentTier = "orchestrator" | "planner" | "executor";
export type ViewKey = "kanban" | "design" | "settings";
export type SessionStatus = "active" | "completed" | "abandoned";
export type SagaStatus =
  | "planning"
  | "executing"
  | "validating"
  | "complete"
  | "compensating"
  | "failed"
  | "needs_input"
  | "paused";
export type TaskStatus = "pending" | "running" | "passed" | "failed" | "compensated" | "blocked";
export type ChatRole = "user" | "orchestrator";
export type ProviderId = "anthropic" | "google" | "openai";
export type DesignArtifactKind = "architecture" | "wireframe" | "flow";
export type TaskAction =
  | "edit_file"
  | "create_file"
  | "delete_file"
  | "run_command"
  | "run_test"
  | "read_and_report"
  | "custom";

export interface AcceptanceCriterion {
  description: string;
  verification: string;
}

export interface RetryMeta {
  max_attempts: number;
  current_attempt: number;
}

export interface CompensationAction {
  description: string;
  commands: string[];
  is_reversible: boolean;
}

export interface OrchestratorToPlannerEnvelope {
  strategy_id: string;
  idempotency_key: string;
  objective: string;
  context: string;
  acceptance_criteria: AcceptanceCriterion[];
  constraints: string[];
  relevant_files: string[];
  non_goals: string[];
  retry: RetryMeta;
  failure_summary_path?: string;
  branch_name: string;
  dry_run: boolean;
}

export interface PlannerToExecutorEnvelope {
  task_id: string;
  parent_strategy_id: string;
  planner_attempt: number;
  sequence: number;
  action: TaskAction;
  instruction: string;
  target_files: string[];
  context_files: string[];
  expected_outcome: string;
  verification: string;
  compensation?: CompensationAction;
  non_goals: string[];
  retry: RetryMeta;
  dry_run: boolean;
}

export interface ExecutorResult {
  task_id: string;
  idempotency_key: string;
  status: "passed" | "failed";
  summary: string;
  failure_report_path?: string;
}

export interface PlannerResult {
  strategy_id: string;
  status: "passed" | "failed" | "needs_input";
  summary: string;
  question?: string;
  failure_summary_path?: string;
}

export interface Session {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: SessionStatus;
  projectPath: string;
  configProfile: string | null;
}

export interface Saga {
  id: string;
  strategyName: string;
  status: SagaStatus;
  branchName: string;
  health: "active" | "compensating" | "failed";
  summary: string;
  attempt: number;
  acceptanceCriteria: AcceptanceCriterion[];
  updatedAt: string;
  dryRun: boolean;
}

export interface Task {
  id: string;
  sagaId: string;
  plannerAttempt: number;
  sequence: number;
  status: TaskStatus;
  actionType: TaskAction;
  instruction: string;
  targetFiles: string[];
  expectedOutcome: string;
  verification: string;
  compensation: CompensationAction | null;
  attempt: number;
  updatedAt: string;
  resultSummary: string | null;
  failureReportPath: string | null;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
}

export interface PendingQuestion {
  id: string;
  sagaId: string | null;
  text: string;
  createdAt: string;
}

export interface PendingApproval {
  taskId: string;
  sagaId: string;
  description: string;
  createdAt: string;
}

export interface DesignArtifact {
  id: string;
  title: string;
  kind: DesignArtifactKind;
  body: string;
  updatedAt: string;
}

export interface FileLockInfo {
  filePath: string;
  taskId: string;
  sagaId: string;
  lockedAt: string;
}

export interface SessionMetrics {
  totalTokensIn: number;
  totalTokensOut: number;
  costUsd: number;
}

export interface MCPServerConfig {
  id: string;
  name: string;
  command: string;
  args: string[];
}

export interface ToolAccessRules {
  [toolName: string]: AgentTier[];
}

export interface ConfigProfile {
  name: string;
  orchestratorModel: string;
  plannerModel: string;
  executorModel: string;
  executorRetryLimit: number;
  plannerRetryLimit: number;
  dryRun: boolean;
  mcpServers: MCPServerConfig[];
  toolAccessRules: ToolAccessRules;
}

export interface ProviderStatus {
  id: ProviderId;
  label: string;
  envVar: string;
  available: boolean;
}

export interface AppStateSnapshot {
  session: Session | null;
  projectPath: string | null;
  sagas: Saga[];
  tasks: Record<string, Task[]>;
  messages: ChatMessage[];
  pendingQuestion: PendingQuestion | null;
  designArtifacts: DesignArtifact[];
  fileLocks: FileLockInfo[];
  pendingApprovals: PendingApproval[];
  metrics: SessionMetrics;
  activeProfile: ConfigProfile;
  dryRunGlobal: boolean;
  providerStatus: ProviderStatus[];
}

export interface RuntimeEvent {
  channel: string;
  payload: unknown;
}

export interface ForemanAPI {
  getState: () => Promise<AppStateSnapshot>;
  sendChat: (message: string) => void;
  pauseSaga: (sagaId: string) => void;
  cancelSaga: (sagaId: string) => void;
  grantApproval: (taskId: string) => void;
  denyApproval: (taskId: string) => void;
  toggleDryRun: (sagaId?: string) => void;
  startSession: (projectPath: string) => void;
  onStateSync: (listener: (snapshot: AppStateSnapshot) => void) => () => void;
}
