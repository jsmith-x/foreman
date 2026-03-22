---
product: "AI Engineering Harness"
doc_type: "Spec"
status: "🔨 Spec In Progress"
created_date: 2026-03-22
last_updated: 2026-03-22
tags: [spec]
---

# AI Engineering Harness — Technical Specification

**Status:** 🔨 In Progress
**Owner:** Jarod Smith
**PRD:** [[PRD]]
**Last Updated:** 2026-03-22

> **Note to code agent:** This document is your source of truth. It contains everything you need to implement this product. If something is ambiguous or missing, check the Open Questions section before proceeding. Do not guess — ask.

---

## 1. Overview

A desktop Electron application that orchestrates a hierarchy of AI agents (Orchestrator → Planner → Executor) to perform complex, multi-file software engineering tasks without context rot. The system uses distributed saga patterns: each agent tier operates with a fresh context window, communicates via structured handoff envelopes, fetches state via tools (never context), and defines compensating actions for every side effect. The user interacts through a kanban mission dashboard (execution pipeline), a design view (Orchestrator's visual model via Pencil MCP), and a persistent chat panel.

---

## 2. Tech Stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Desktop Runtime | Electron | Cross-platform (macOS, Linux, Windows). Chromium-based renderer for the UI. |
| Frontend | React + TypeScript | Component-based UI. Kanban board, design view, chat panel, settings. |
| Styling | Tailwind CSS | Utility-first. Fast iteration on layout-heavy UI (kanban, cards, panels). |
| State Management | Zustand | Lightweight, minimal boilerplate. Fits the event-driven nature of the app. |
| Backend (Main Process) | Node.js + TypeScript | Electron main process handles agent lifecycle, MCP connections, SQLite, git operations. |
| Database | SQLite (via better-sqlite3) | Local persistence for sessions, sagas, tasks, logs, metrics. Synchronous API avoids callback complexity in the main process. |
| IPC | Electron IPC (contextBridge) | Main ↔ renderer communication for agent events, status updates, user actions. |
| AI Provider SDKs | @anthropic-ai/sdk, @google/generative-ai, openai | One SDK per provider. Abstracted behind a common `ModelProvider` interface. |
| MCP Client | @modelcontextprotocol/sdk | Standard MCP client for connecting to tool servers. |
| Pencil Integration | Pencil MCP server | Bundled as a first-class MCP integration. Orchestrator uses it to generate design artifacts. |
| Git Operations | simple-git | Node.js git wrapper for branch management, saga safety nets, file compensation. |
| Real-time Updates | EventEmitter / Electron IPC | Agent status changes propagate from main process → renderer via typed events. |
| Testing | Vitest (unit/integration) + Playwright (E2E) | Vitest for agent logic and saga coordination. Playwright for Electron UI tests. |

### Key Dependencies

- `better-sqlite3` — Synchronous SQLite bindings for Node.js
- `simple-git` — Git operations for branch management and compensations
- `uuid` — Idempotency key generation
- `@modelcontextprotocol/sdk` — MCP client protocol
- Provider SDKs: `@anthropic-ai/sdk`, `@google/generative-ai`, `openai`
- `electron-store` — For non-sensitive config (window state, UI preferences). NOT for API keys.

---

## 3. Architecture

### Component Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Electron App                          │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │              Renderer Process (React)            │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │    │
│  │  │  Kanban   │  │  Design  │  │    Chat      │  │    │
│  │  │  View     │  │  View    │  │    Panel     │  │    │
│  │  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │    │
│  │       │              │               │          │    │
│  │       └──────────────┼───────────────┘          │    │
│  │                      │ IPC                      │    │
│  └──────────────────────┼──────────────────────────┘    │
│                         │                               │
│  ┌──────────────────────┼──────────────────────────┐    │
│  │           Main Process (Node.js)                │    │
│  │                      │                          │    │
│  │  ┌──────────────────────────────────────────┐   │    │
│  │  │            Agent Runtime                  │   │    │
│  │  │                                           │   │    │
│  │  │  ┌──────────────┐                        │   │    │
│  │  │  │ Orchestrator  │ ← user chat            │   │    │
│  │  │  │ (high-tier)   │                        │   │    │
│  │  │  └──────┬───────┘                        │   │    │
│  │  │         │ envelopes                       │   │    │
│  │  │  ┌──────┴───────┐                        │   │    │
│  │  │  │   Planner(s)  │ (mid-tier, fresh ctx)  │   │    │
│  │  │  └──────┬───────┘                        │   │    │
│  │  │         │ envelopes                       │   │    │
│  │  │  ┌──────┴───────┐                        │   │    │
│  │  │  │  Executor(s)  │ (mini, fresh ctx)      │   │    │
│  │  │  └──────────────┘                        │   │    │
│  │  └──────────────────────────────────────────┘   │    │
│  │                                                 │    │
│  │  ┌───────────┐ ┌───────────┐ ┌──────────────┐  │    │
│  │  │  SQLite   │ │    Git    │ │  MCP Manager │  │    │
│  │  │  Store    │ │  Manager  │ │  (+ Pencil)  │  │    │
│  │  └───────────┘ └───────────┘ └──────────────┘  │    │
│  │                                                 │    │
│  │  ┌──────────────────────────────────────────┐   │    │
│  │  │         Model Provider Adapter           │   │    │
│  │  │  ┌──────────┐┌───────┐┌────────┐        │   │    │
│  │  │  │ Anthropic ││Google ││ OpenAI │        │   │    │
│  │  │  └──────────┘└───────┘└────────┘        │   │    │
│  │  └──────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Local Filesystem                     │   │
│  │  User's codebase · Git repos · Failure temp files │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Electron over web app | Electron | Must access local filesystem, run shell commands, manage git branches. Web app would require a local server anyway. |
| SQLite over Postgres/file-based | SQLite (better-sqlite3) | Single-user, local-only. No server overhead. Synchronous API simplifies saga state management in the main process. |
| Zustand over Redux | Zustand | Less boilerplate for a real-time event-driven UI. Subscriptions map cleanly to agent status updates. |
| Separate main/renderer agent logic | Main process owns all agents | Agents make API calls, run shell commands, manage files. This must be in the main process. Renderer only displays state and receives events via IPC. |
| Provider adapter pattern | Common `ModelProvider` interface | Swap providers per tier without changing agent logic. Isolates SDK-specific code. |
| DB-backed file locks | SQLite `file_locks` table | In-process locks wouldn't survive crashes. Lock files on disk are fragile. DB-backed locks are queryable, recoverable, and visible to the UI. |
| Saga state in DB | SQLite `sagas` + `tasks` tables | Must survive app crashes. Enables replay, debugging, and metrics. In-memory state is reconstructed from DB on startup. |
| Failure reports as markdown files | Markdown on disk | Human-readable for debugging. Agents read them via tool calls (tools over context). Cleaned up after saga completion. |

---

## 4. Data Model

### SQLite Schema

```sql
-- Sessions: top-level user sessions
CREATE TABLE sessions (
  id            TEXT PRIMARY KEY,   -- uuid
  created_at    TEXT NOT NULL,      -- ISO 8601
  updated_at    TEXT NOT NULL,
  status        TEXT NOT NULL,      -- 'active' | 'completed' | 'abandoned'
  project_path  TEXT NOT NULL,      -- absolute path to user's codebase
  config_profile TEXT               -- name of the config profile used
);

-- Sagas: one per strategy card
CREATE TABLE sagas (
  id            TEXT PRIMARY KEY,   -- uuid
  session_id    TEXT NOT NULL REFERENCES sessions(id),
  strategy_name TEXT NOT NULL,      -- human-readable name for the card
  status        TEXT NOT NULL,      -- 'planning' | 'executing' | 'validating' | 'complete' | 'compensating' | 'failed' | 'needs_input' | 'paused'
  branch_name   TEXT NOT NULL,      -- git branch for this saga
  attempt       INTEGER NOT NULL DEFAULT 1,  -- planner attempt number (1 or 2)
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  envelope      TEXT NOT NULL,      -- JSON: the OrchestratorToPlannerEnvelope
  dry_run       INTEGER NOT NULL DEFAULT 0  -- 1 = dry run mode
);

-- Tasks: one per executor job
CREATE TABLE tasks (
  id              TEXT PRIMARY KEY,   -- uuid (idempotency key)
  saga_id         TEXT NOT NULL REFERENCES sagas(id),
  planner_attempt INTEGER NOT NULL,   -- which planner attempt spawned this
  sequence        INTEGER NOT NULL,   -- execution order within the plan
  status          TEXT NOT NULL,      -- 'pending' | 'running' | 'passed' | 'failed' | 'compensated' | 'blocked'
  action_type     TEXT NOT NULL,      -- 'edit_file' | 'run_command' | 'read_file' | 'run_test' | 'custom'
  instruction     TEXT NOT NULL,      -- NL instruction for the executor
  target_files    TEXT,               -- JSON array of file paths
  expected_outcome TEXT NOT NULL,     -- NL description of success
  verification    TEXT NOT NULL,      -- runnable verification command or check
  compensation    TEXT,               -- NL compensation action (null if no side effects)
  is_reversible   INTEGER NOT NULL DEFAULT 1,  -- 0 = requires user approval
  attempt         INTEGER NOT NULL DEFAULT 1,  -- executor attempt number (1-5)
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL,
  result_summary  TEXT,              -- executor's report on completion
  failure_report_path TEXT           -- path to markdown failure report (if failed)
);

-- File locks: concurrency control
CREATE TABLE file_locks (
  file_path     TEXT PRIMARY KEY,
  task_id       TEXT NOT NULL REFERENCES tasks(id),
  saga_id       TEXT NOT NULL REFERENCES sagas(id),
  locked_at     TEXT NOT NULL
);

-- Agent logs: detailed trace for debugging and replay
CREATE TABLE agent_logs (
  id            TEXT PRIMARY KEY,   -- uuid
  session_id    TEXT NOT NULL REFERENCES sessions(id),
  saga_id       TEXT,               -- nullable for orchestrator-level logs
  task_id       TEXT,               -- nullable for planner/orchestrator logs
  agent_tier    TEXT NOT NULL,      -- 'orchestrator' | 'planner' | 'executor'
  event_type    TEXT NOT NULL,      -- 'spawn' | 'handoff' | 'tool_call' | 'tool_result' | 'question' | 'validation' | 'failure' | 'compensation' | 'complete'
  payload       TEXT NOT NULL,      -- JSON: event-specific data
  tokens_in     INTEGER,
  tokens_out    INTEGER,
  model         TEXT,               -- model used for this event
  provider      TEXT,               -- 'anthropic' | 'google' | 'openai'
  cost_usd      REAL,              -- estimated cost
  created_at    TEXT NOT NULL
);

-- Chat messages: orchestrator ↔ user conversation
CREATE TABLE chat_messages (
  id            TEXT PRIMARY KEY,   -- uuid
  session_id    TEXT NOT NULL REFERENCES sessions(id),
  role          TEXT NOT NULL,      -- 'user' | 'orchestrator'
  content       TEXT NOT NULL,
  created_at    TEXT NOT NULL
);

-- Config profiles
CREATE TABLE config_profiles (
  name                TEXT PRIMARY KEY,
  orchestrator_model  TEXT NOT NULL,  -- e.g. 'anthropic:opus-extended'
  planner_model       TEXT NOT NULL,
  executor_model      TEXT NOT NULL,
  executor_retry_limit INTEGER NOT NULL DEFAULT 5,
  planner_retry_limit  INTEGER NOT NULL DEFAULT 2,
  mcp_servers         TEXT NOT NULL,  -- JSON array of MCP server configs
  tool_access_rules   TEXT,           -- JSON: tier-scoped tool restrictions
  created_at          TEXT NOT NULL,
  updated_at          TEXT NOT NULL
);
```

### Handoff Envelope Types (TypeScript)

```typescript
// === Common Types ===

interface AcceptanceCriterion {
  description: string;          // NL description of what "pass" looks like
  verification: string;         // runnable command or tool call to check
}

interface RetryMeta {
  max_attempts: number;
  current_attempt: number;
}

// === Orchestrator → Planner ===

interface OrchestratorToPlannerEnvelope {
  strategy_id: string;          // uuid — matches saga.id
  idempotency_key: string;      // uuid — unique per planner attempt
  objective: string;            // NL: what this strategy should accomplish
  context: string;              // NL: distilled user intent (NOT raw conversation)
  acceptance_criteria: AcceptanceCriterion[];
  constraints: string[];        // NL: technical or product constraints
  relevant_files: string[];     // paths the planner should be aware of (read via tools)
  non_goals: string[];          // explicitly out of scope
  retry: RetryMeta;
  failure_summary_path?: string; // path to previous attempt's failure summary (if retry)
  branch_name: string;          // git branch to work on
  dry_run: boolean;
}

// === Planner → Executor ===

interface PlannerToExecutorEnvelope {
  task_id: string;              // uuid — idempotency key, matches tasks.id
  parent_strategy_id: string;   // links back to saga
  planner_attempt: number;      // which planner attempt this belongs to
  sequence: number;             // execution order
  action: TaskAction;           // typed enum
  instruction: string;          // NL: what to do
  target_files: string[];       // files to modify (will be locked)
  context_files: string[];      // files to READ for context (not locked)
  expected_outcome: string;     // NL: what success looks like
  verification: string;         // runnable check
  compensation?: CompensationAction; // how to undo this task
  non_goals: string[];          // what NOT to do
  retry: RetryMeta;
  dry_run: boolean;
}

type TaskAction =
  | 'edit_file'
  | 'create_file'
  | 'delete_file'
  | 'run_command'
  | 'run_test'
  | 'read_and_report'
  | 'custom';

interface CompensationAction {
  description: string;          // NL: what compensation does
  commands: string[];           // shell commands to execute in order
  is_reversible: boolean;       // false = requires user approval before task executes
}

// === Executor → Parent (Result) ===

interface ExecutorResult {
  task_id: string;
  idempotency_key: string;
  status: 'passed' | 'failed';
  summary: string;              // NL: what was done and what happened
  failure_report_path?: string; // path to markdown failure report (if failed)
}

// === Planner → Orchestrator (Result) ===

interface PlannerResult {
  strategy_id: string;
  status: 'passed' | 'failed' | 'needs_input';
  summary: string;              // NL: what was accomplished or what went wrong
  question?: string;            // if needs_input: what the planner needs from the user
  failure_summary_path?: string;
}
```

### Failure Report Markdown Structure

Failure reports are written to: `{project_path}/.harness/failures/{task_id}-attempt-{n}.md`

```markdown
# Failure Report

**Task ID:** {task_id}
**Attempt:** {n} of {max}
**Action:** {action_type}
**Timestamp:** {ISO 8601}

## Instruction

{The instruction the executor received}

## Expected Outcome

{What was supposed to happen}

## What Happened

{What actually happened — executor's description}

## Verification Result

{Output of the verification command}

## Error Details

{Stack traces, error messages, command output — whatever is relevant}

## Files Touched

{List of files that were read or modified}
```

---

## 5. API Design

This is not a web API — it's an inter-process and inter-agent protocol. "API" here means the interfaces between system components.

### Model Provider Adapter

```typescript
interface ModelProvider {
  id: string;                     // 'anthropic' | 'google' | 'openai'
  chat(params: ChatParams): Promise<ChatResponse>;
  isAvailable(): boolean;         // checks env var
}

interface ChatParams {
  model: string;                  // provider-specific model ID
  system: string;                 // system prompt
  messages: Message[];
  tools?: ToolDefinition[];       // MCP-compatible tool definitions
  max_tokens?: number;
}

interface ChatResponse {
  content: string;
  tool_calls?: ToolCall[];
  tokens_in: number;
  tokens_out: number;
  cost_usd: number;
}
```

Provider implementations read API keys from environment variables:

```
ANTHROPIC_API_KEY
GOOGLE_AI_API_KEY
OPENAI_API_KEY
```

### Agent Lifecycle

```typescript
interface AgentRuntime {
  // Spawn agents
  spawnOrchestrator(sessionId: string, projectPath: string): Promise<void>;
  spawnPlanner(envelope: OrchestratorToPlannerEnvelope): Promise<PlannerResult>;
  spawnExecutor(envelope: PlannerToExecutorEnvelope): Promise<ExecutorResult>;

  // Control
  pauseSaga(sagaId: string): void;
  cancelSaga(sagaId: string): Promise<void>;  // triggers compensation
  redirectSaga(sagaId: string, newDirection: string): Promise<void>;

  // Events (main → renderer)
  on(event: AgentEvent, handler: EventHandler): void;
}

type AgentEvent =
  | 'saga:created'
  | 'saga:status_changed'
  | 'task:created'
  | 'task:status_changed'
  | 'task:locked_file'
  | 'task:unlocked_file'
  | 'chat:message'
  | 'chat:question'          // orchestrator needs user input
  | 'design:updated'         // pencil artifact changed
  | 'approval:required'      // non-reversible action needs user OK
  | 'metrics:updated';
```

### IPC Protocol (Main ↔ Renderer)

```typescript
// Renderer → Main (user actions)
interface IPCFromRenderer {
  'chat:send': (message: string) => void;
  'saga:pause': (sagaId: string) => void;
  'saga:cancel': (sagaId: string) => void;
  'saga:redirect': (sagaId: string, direction: string) => void;
  'approval:grant': (taskId: string) => void;
  'approval:deny': (taskId: string) => void;
  'config:save': (profile: ConfigProfile) => void;
  'config:load': (name: string) => void;
  'session:start': (projectPath: string) => void;
  'dryrun:toggle': (sagaId?: string) => void;  // global if no sagaId
}

// Main → Renderer (state updates)
// All AgentEvent types listed above, plus:
interface IPCFromMain {
  'state:full_sync': (state: AppState) => void;  // on connect/reconnect
  // ...all AgentEvent types with payloads
}
```

### MCP Integration

```typescript
interface MCPManager {
  connect(serverConfig: MCPServerConfig): Promise<void>;
  disconnect(serverId: string): void;
  listTools(serverId?: string): ToolDefinition[];
  callTool(serverId: string, toolName: string, args: any): Promise<any>;
  getToolsForTier(tier: AgentTier, accessRules?: ToolAccessRules): ToolDefinition[];
}

type AgentTier = 'orchestrator' | 'planner' | 'executor';

interface ToolAccessRules {
  // tool name → allowed tiers. If not listed, defaults to all tiers.
  [toolName: string]: AgentTier[];
}
```

### Git Manager

```typescript
interface GitManager {
  createBranch(branchName: string): Promise<void>;
  switchToBranch(branchName: string): Promise<void>;
  commitAll(message: string): Promise<string>;  // returns commit hash
  revertBranch(branchName: string): Promise<void>;
  deleteBranch(branchName: string): Promise<void>;
  checkoutFile(filePath: string): Promise<void>;  // compensation for file edits
}
```

### File Lock Manager

```typescript
interface FileLockManager {
  acquireLock(filePath: string, taskId: string, sagaId: string): boolean;  // returns false if already locked
  releaseLock(filePath: string, taskId: string): void;
  releaseAllForTask(taskId: string): void;
  releaseAllForSaga(sagaId: string): void;
  isLocked(filePath: string): { locked: boolean; taskId?: string; sagaId?: string };
  getLockedFiles(): FileLockInfo[];
}
```

---

## 6. Frontend Structure

### Pages / Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | `AppShell` | Main layout — view switcher, chat panel, active view |
| `/kanban` | `KanbanView` | Kanban board with strategy cards |
| `/kanban/:sagaId` | `SagaDetailView` | Drill-down into a strategy card |
| `/design` | `DesignView` | Pencil MCP artifact renderer |
| `/settings` | `SettingsView` | Configuration: models, retry budgets, MCP, env status |

### State Management (Zustand)

```typescript
interface AppStore {
  // Session
  session: Session | null;
  projectPath: string | null;

  // Sagas (kanban cards)
  sagas: Map<string, Saga>;
  sagaOrder: string[];  // column ordering

  // Tasks (per saga)
  tasks: Map<string, Task[]>;

  // Chat
  messages: ChatMessage[];
  pendingQuestion: PendingQuestion | null;

  // Design
  designArtifacts: DesignArtifact[];

  // File locks
  fileLocks: FileLockInfo[];

  // Approvals
  pendingApprovals: PendingApproval[];

  // Metrics
  metrics: SessionMetrics;

  // Config
  activeProfile: ConfigProfile | null;
  dryRunGlobal: boolean;

  // Actions
  sendMessage: (text: string) => void;
  pauseSaga: (sagaId: string) => void;
  cancelSaga: (sagaId: string) => void;
  grantApproval: (taskId: string) => void;
  denyApproval: (taskId: string) => void;
  toggleDryRun: (sagaId?: string) => void;
}
```

### Key Components

- **`AppShell`** — Top-level layout. View switcher tabs (Kanban / Design), persistent chat panel on the right, notification badges for questions and approvals.
- **`KanbanBoard`** — Columns for each saga status. Cards are draggable (for manual reordering, not status changes). Each card shows strategy name, status badge, saga health indicator, token cost.
- **`SagaCard`** — Card component. Click to drill down. Shows mini progress bar of tasks (passed/running/failed).
- **`SagaDetailView`** — Full-page drill-down. Tabs: Plan (the planner's plan), Tasks (executor list with status, logs, lock indicators), Criteria (acceptance tests), Log (agent reasoning timeline).
- **`DesignCanvas`** — Renders Pencil MCP output. Updates via events. The user views but doesn't directly edit (the Orchestrator owns the artifact).
- **`ChatPanel`** — Message list + input. Highlights questions that need answers. Shows "typing" indicator when Orchestrator is thinking. Approval requests appear inline with accept/deny buttons.
- **`SettingsView`** — Tabbed: Providers (env var status, model selection per tier), Budgets (retry limits), MCP (connected servers, tool access scoping), Profiles (save/load).

---

## 7. File & Folder Structure

```
ai-engineering-harness/
├── package.json
├── electron-builder.yml          # Electron packaging config
├── tsconfig.json
├── tailwind.config.ts
├── vite.config.ts                # Vite for renderer
│
├── src/
│   ├── main/                     # Electron main process
│   │   ├── index.ts              # App entry point, window management
│   │   ├── ipc.ts                # IPC handler registration
│   │   │
│   │   ├── agents/               # Agent runtime
│   │   │   ├── runtime.ts        # AgentRuntime implementation
│   │   │   ├── orchestrator.ts   # Orchestrator agent logic + system prompt
│   │   │   ├── planner.ts        # Planner agent logic + system prompt
│   │   │   ├── executor.ts       # Executor agent logic + system prompt
│   │   │   └── prompts/          # System prompt templates per tier
│   │   │       ├── orchestrator.system.md
│   │   │       ├── planner.system.md
│   │   │       └── executor.system.md
│   │   │
│   │   ├── providers/            # Model provider adapters
│   │   │   ├── interface.ts      # ModelProvider interface
│   │   │   ├── anthropic.ts
│   │   │   ├── google.ts
│   │   │   ├── openai.ts
│   │   │   └── registry.ts       # Provider registry + env var checking
│   │   │
│   │   ├── saga/                 # Saga coordination
│   │   │   ├── coordinator.ts    # Saga lifecycle management
│   │   │   ├── compensation.ts   # Compensation execution (run by Planner)
│   │   │   └── file-locks.ts     # FileLockManager
│   │   │
│   │   ├── mcp/                  # MCP integration
│   │   │   ├── manager.ts        # MCPManager
│   │   │   ├── pencil.ts         # Pencil-specific integration
│   │   │   └── tool-access.ts    # Tier-based tool access control
│   │   │
│   │   ├── git/                  # Git operations
│   │   │   └── manager.ts        # GitManager
│   │   │
│   │   ├── db/                   # Database
│   │   │   ├── schema.ts         # Table creation + migrations
│   │   │   ├── store.ts          # CRUD operations
│   │   │   └── migrations/       # Schema version migrations
│   │   │
│   │   └── util/
│   │       ├── idempotency.ts    # Key generation + validation
│   │       ├── failure-report.ts # Markdown report writer/reader
│   │       └── cost.ts           # Token → USD estimation
│   │
│   ├── renderer/                 # Electron renderer process (React)
│   │   ├── index.html
│   │   ├── main.tsx              # React entry point
│   │   │
│   │   ├── store/                # Zustand state
│   │   │   ├── app.ts            # Main app store
│   │   │   └── ipc-sync.ts       # Sync store with main process events
│   │   │
│   │   ├── views/
│   │   │   ├── AppShell.tsx      # Layout + view switcher
│   │   │   ├── KanbanView.tsx
│   │   │   ├── DesignView.tsx
│   │   │   ├── SettingsView.tsx
│   │   │   └── SagaDetailView.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── kanban/
│   │   │   │   ├── Board.tsx
│   │   │   │   ├── Column.tsx
│   │   │   │   └── SagaCard.tsx
│   │   │   ├── chat/
│   │   │   │   ├── ChatPanel.tsx
│   │   │   │   ├── MessageList.tsx
│   │   │   │   ├── MessageBubble.tsx
│   │   │   │   └── ApprovalRequest.tsx
│   │   │   ├── design/
│   │   │   │   └── DesignCanvas.tsx
│   │   │   ├── saga/
│   │   │   │   ├── TaskList.tsx
│   │   │   │   ├── TaskRow.tsx
│   │   │   │   ├── PlanView.tsx
│   │   │   │   └── AgentTimeline.tsx
│   │   │   ├── settings/
│   │   │   │   ├── ProviderTab.tsx
│   │   │   │   ├── BudgetTab.tsx
│   │   │   │   ├── MCPTab.tsx
│   │   │   │   └── ProfileTab.tsx
│   │   │   └── shared/
│   │   │       ├── StatusBadge.tsx
│   │   │       └── FileLockIndicator.tsx
│   │   │
│   │   └── hooks/
│   │       ├── useIPC.ts
│   │       └── useSagaDetail.ts
│   │
│   ├── shared/                   # Shared between main + renderer
│   │   ├── types.ts              # All TypeScript types (envelopes, events, etc.)
│   │   ├── constants.ts          # Status enums, default configs
│   │   └── events.ts             # AgentEvent type definitions
│   │
│   └── preload/
│       └── index.ts              # contextBridge for secure IPC
│
├── tests/
│   ├── unit/
│   │   ├── agents/
│   │   ├── saga/
│   │   ├── providers/
│   │   └── db/
│   ├── integration/
│   │   ├── orchestrator-planner.test.ts
│   │   ├── saga-compensation.test.ts
│   │   └── file-locking.test.ts
│   └── e2e/
│       ├── kanban-flow.test.ts
│       └── dry-run.test.ts
│
└── .harness/                     # Runtime directory (in user's project)
    └── failures/                 # Failure report markdown files
```

---

## 8. Implementation Plan

### Phase 0: Scaffold (Week 1)

- [ ] Initialize Electron + React + TypeScript + Vite project
- [ ] Set up Tailwind, Zustand, Vitest, Playwright
- [ ] Set up SQLite with schema creation
- [ ] Implement `ModelProvider` interface + Anthropic adapter (start with one provider)
- [ ] Basic Electron IPC bridge (preload + contextBridge)
- [ ] Basic `AppShell` with placeholder views

### Phase 1: Agent Core — Dry Run (Weeks 2-3)

- [ ] Implement `Orchestrator` agent: system prompt, conversation management, strategy decomposition
- [ ] Implement `Planner` agent: receives envelope, produces task list, defines verification + compensation
- [ ] Implement `Executor` agent: receives task, performs action, reports result
- [ ] Implement envelope serialization/deserialization
- [ ] Implement `ChatPanel` — user ↔ Orchestrator conversation
- [ ] Implement dry run mode end-to-end: Orchestrator → Planner → task list, no execution
- [ ] **Test:** User can describe a feature, Orchestrator asks questions, decomposes into strategy cards, Planners produce plans — all visible in UI, nothing executes.

### Phase 2: Saga Engine (Weeks 3-4)

- [ ] Implement saga coordinator: lifecycle management, state machine
- [ ] Implement `GitManager`: branch creation per saga, checkout, revert
- [ ] Implement `FileLockManager`: DB-backed acquire/release/query
- [ ] Implement idempotency key generation and tracing
- [ ] Implement failure report writer (markdown)
- [ ] Implement Ralph Wiggum loop: Executor retry cycle (5 attempts, failure temp files)
- [ ] Implement Planner retry cycle (2 attempts, fresh Planner with failure summary)
- [ ] Implement escalation to Orchestrator → user
- [ ] Implement compensation execution (Planner runs compensations in reverse order)
- [ ] **Test:** Full saga lifecycle — execute tasks, handle failures, retry, compensate, escalate.

### Phase 3: Kanban Dashboard (Weeks 4-5)

- [ ] Implement `KanbanBoard` with columns per saga status
- [ ] Implement `SagaCard` with status badge, progress bar, cost
- [ ] Implement `SagaDetailView` with Plan/Tasks/Criteria/Log tabs
- [ ] Implement real-time updates via IPC events
- [ ] Implement file lock indicators in task list
- [ ] Implement pause/cancel/redirect controls
- [ ] Implement approval request flow for non-reversible actions
- [ ] **Test:** User can visually follow a full saga lifecycle through the kanban board.

### Phase 4: Design View (Week 5-6)

- [ ] Integrate Pencil MCP server as bundled dependency
- [ ] Implement `DesignCanvas` renderer for Pencil output
- [ ] Add Pencil tools to Orchestrator's tool set
- [ ] Implement automatic design artifact generation in Orchestrator's workflow
- [ ] Define trigger points: after user answers, after strategy decomposition, after saga completion
- [ ] Implement real-time design view updates via events
- [ ] **Test:** Orchestrator generates architecture/UI diagrams during conversation; design view updates live.

### Phase 5: Multi-Provider + Configuration (Week 6-7)

- [ ] Implement Google adapter
- [ ] Implement OpenAI adapter
- [ ] Implement `SettingsView`: provider status, model selection per tier, retry budgets
- [ ] Implement MCP server connection management UI
- [ ] Implement tool access scoping (tier-based restrictions)
- [ ] Implement config profiles: save/load/switch
- [ ] Implement session metrics: token usage, cost tracking, display in dashboard
- [ ] **Test:** User can configure different providers per tier, save profiles, see cost tracking.

### Phase 6: Polish & Hardening (Week 7-8)

- [ ] Crash recovery: reconstruct in-memory state from SQLite on startup
- [ ] Handle app shutdown mid-saga gracefully (persist state, resume on restart)
- [ ] Error boundaries in React for all views
- [ ] Loading states and skeleton UI during agent operations
- [ ] Keyboard shortcuts for common actions
- [ ] Session history view (past sessions, replay timelines)
- [ ] E2E tests for full user workflows
- [ ] Package with electron-builder for macOS, Linux, Windows

---

## 9. Error Handling & Edge Cases

| Scenario | Expected Behavior |
|----------|------------------|
| Executor fails acceptance test | Write failure report to temp file, spawn fresh Executor (up to 5 attempts) |
| Executor fails 5 times | Planner reads all failure reports, synthesizes summary, spawns fresh Planner for retry |
| Planner fails twice | Compensate all completed tasks in reverse, escalate to Orchestrator, Orchestrator asks user |
| Non-reversible action requested | Surface approval request in chat + dashboard. Executor blocks until user approves or denies. |
| File lock contention | Executor waits. If wait exceeds 60s, report back to Planner as blocked. Planner can resequence. |
| API key missing for configured provider | Settings view shows error state. Agent spawn fails with clear error message. Suggest the env var to set. |
| Model API rate limit / timeout | Retry with exponential backoff (3 attempts, 2s/4s/8s). On exhaustion, report as task failure. |
| App crashes mid-saga | On restart, load saga state from SQLite. Resume from last persisted state. In-flight tasks are marked failed and retried. |
| Git branch conflict | Saga branch is created from current HEAD. If user's working tree is dirty, warn before starting. |
| User cancels a saga | Trigger compensation for all completed steps in reverse. Delete saga branch. Mark saga as 'failed'. |
| Orchestrator context window fills up | Orchestrator is long-lived. If context approaches limit, summarize conversation history and continue with compressed context. This is the one agent that may need context management — monitor closely. |
| MCP server disconnects mid-saga | Retry connection 3 times. On failure, mark affected tools as unavailable and notify user. Tasks requiring those tools are blocked. |

---

## 10. Testing Requirements

| Area | Test Type | Notes |
|------|-----------|-------|
| Envelope serialization/deserialization | Unit | Validate all TypeScript types round-trip through JSON |
| Model provider adapters | Unit (mocked) | Verify each adapter maps to/from provider SDK correctly |
| Saga state machine | Unit | All state transitions, compensation ordering |
| File lock manager | Unit | Acquire, release, contention, crash recovery |
| Ralph Wiggum loop (executor retry) | Integration | 5-failure cycle with temp files, fresh executor spawns |
| Ralph Wiggum loop (planner retry) | Integration | 2-failure cycle with fresh planner, failure summary passing |
| Compensation execution | Integration | Verify compensations run in correct reverse order |
| Idempotency | Integration | Re-execute same task ID, verify no double side effects |
| Git branch management | Integration | Create, commit, revert branch per saga |
| Orchestrator → Planner → Executor full flow | Integration | End-to-end with mocked model responses |
| Dry run mode | Integration | Verify no executor side effects in dry run |
| Kanban board state sync | E2E | Events flow from saga engine → IPC → Zustand → React |
| Approval flow | E2E | Non-reversible action → approval request → user grants → executor proceeds |
| App crash recovery | E2E | Kill app mid-saga, restart, verify state recovery |

---

## 11. Environment & Configuration

```env
# Required: at least one provider must be configured
ANTHROPIC_API_KEY=
GOOGLE_AI_API_KEY=
OPENAI_API_KEY=

# Optional: Pencil MCP server path (defaults to bundled)
PENCIL_MCP_PATH=
```

The app reads environment variables at startup. The settings view displays which providers are available based on which keys are set. If no keys are set, the app launches but cannot start a session — the settings view explains what's needed.

Default configuration (overridable via profiles):

```json
{
  "orchestrator_model": "anthropic:claude-opus-4-6",
  "planner_model": "anthropic:claude-sonnet-4-6",
  "executor_model": "anthropic:claude-haiku-4-5",
  "executor_retry_limit": 5,
  "planner_retry_limit": 2,
  "dry_run": false
}
```

---

## 12. Open Questions

_These are implementation-level decisions that the code agent should flag if they become blockers._

- [ ] Orchestrator context management: The Orchestrator is the one long-lived agent. When its context window fills, how is conversation history compressed? Rolling summary? Separate summarization call? This needs experimentation.
- [ ] Pencil MCP output format: What artifact format does Pencil produce? How does it render in Electron? Need to test the integration early (Phase 4).
- [ ] Parallel saga execution: The PRD lists this as "Nice to Have (Future)." The architecture supports it (each saga is independent), but the UI and resource management need thought.
- [ ] Cost estimation accuracy: Token→USD mapping varies by provider and model. Use best-available pricing. Accept some inaccuracy.

---

## 13. Out of Scope (v1)

- Multi-user / collaborative sessions
- Non-engineering use cases (writing, research, data analysis)
- Custom model training or fine-tuning
- Cloud deployment or hosted version
- Mobile app
- Plugin/extension marketplace for MCP servers
- Session-to-session learning or memory
- Automated testing of the *user's* code (the harness tests its own output against acceptance criteria, but doesn't maintain a test suite for the user)
