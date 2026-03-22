# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Status

Foreman is currently in the **specification phase**. `Spec.md` (technical spec) and `PRD.md` (product requirements) are complete. Implementation has not started — no `package.json` or source files exist yet.

## What Is Foreman

An Electron desktop app that orchestrates a 3-tier AI agent hierarchy to solve "context rot" — the degradation that occurs as an AI agent's context window fills with stale information. Each tier runs with a **fresh context window** and communicates only via structured handoff envelopes.

```
User ↔ Orchestrator (claude-opus, stateful) → Planner (claude-sonnet, fresh context) → Executor (claude-haiku, fresh context)
```

## Planned Commands (once scaffolded)

```bash
npm run dev          # Electron + React hot reload
npm run build        # Production bundle
npm test             # Vitest unit + integration
npm run e2e          # Playwright E2E
npm run lint         # TypeScript + ESLint
```

Run a single test:
```bash
npx vitest run tests/unit/saga.test.ts
```

## Architecture

### Process Model
- **Main process** (`src/main/`) — all agents, SQLite, git, MCP, file locks. Agents must be in main process (filesystem access, shell commands).
- **Renderer process** (`src/renderer/`) — React + Zustand UI (Kanban, Design View, Chat panel).
- **Preload** (`src/preload/`) — `contextBridge` IPC bridge between main and renderer.
- **Shared** (`src/shared/`) — TypeScript types, constants, IPC event names shared across processes.

### Agent Hierarchy
1. **Orchestrator** — Interprets user intent, asks clarifying questions, decomposes work into strategy cards. Runs a high-tier model; maintains long-running session context.
2. **Planner** — Receives one strategy card via `OrchestratorToPlannerEnvelope`. Creates an ordered list of executor tasks. Retries up to 2 times on failure.
3. **Executor** — Receives one atomic task via `PlannerToExecutorEnvelope`. Performs a single surgical operation. Retries up to 5 times on failure.

Each Planner and Executor spawn gets a **fresh context window** — they receive only the handoff envelope and read any needed state via tool calls (never via inflated context).

### Handoff Envelopes
Typed TypeScript interfaces defined in `src/shared/types.ts`:
- `OrchestratorToPlannerEnvelope` — strategy intent + acceptance criteria (no file contents)
- `PlannerToExecutorEnvelope` — atomic task + verification steps + `CompensationAction` (how to undo)
- `ExecutorResult` / `PlannerResult` — pass/fail + path to failure report on disk (never in context)

### Saga Pattern
Each strategy card is a saga. Tasks are saga steps. Every task defines a `CompensationAction` for rollback. On saga failure, compensation runs in reverse order. Non-reversible actions (API calls, emails) require explicit user approval before execution.

### Retry / Escalation (Ralph Wiggum Loop)
```
Executor fails → retry (up to 5×) → Planner retries with fresh context + failure report → Orchestrator escalates to user
```
Failure reports are written to `.harness/failures/` as markdown files. Agents read them via tool calls — never passed in context.

### Persistence
- **SQLite** (`better-sqlite3`) — sessions, sagas, tasks, file locks, agent logs, chat messages, config profiles
- **Git** — one branch per saga as a safety net; full branch revert on saga failure
- **DB-backed file locks** — queryable, crash-safe concurrency control; prevents two executors from editing the same file

### Key Design Choices
| Decision | Why |
|---|---|
| Agents in main process | Need filesystem + shell access |
| SQLite (not Postgres) | Single-user local app; sync API simplifies saga state |
| Zustand (not Redux) | Less boilerplate for event-driven real-time UI |
| Failure reports on disk | Human-readable debug artifacts; agents read via tools, not context |
| Provider adapter pattern | Swap Anthropic/Google/OpenAI per tier without changing agent logic |
| DB-backed file locks | Visible in UI, survives crashes, queryable |

## Model Defaults
```
orchestrator: anthropic:claude-opus-4-6
planner:      anthropic:claude-sonnet-4-6
executor:     anthropic:claude-haiku-4-5
```
Configurable per-session via Settings view.

## Required Environment Variables
```
ANTHROPIC_API_KEY    # Required
GOOGLE_AI_API_KEY    # Optional
OPENAI_API_KEY       # Optional
PENCIL_MCP_PATH      # Optional (Pencil MCP server path)
```

## Tech Stack
- Electron + React + TypeScript
- Vite (renderer bundler), Tailwind CSS
- `@anthropic-ai/sdk`, `@google/generative-ai`, `openai`
- `@modelcontextprotocol/sdk` for MCP tool integration
- `better-sqlite3` for SQLite
- `simple-git` for git operations
- Vitest (unit/integration), Playwright (E2E)
