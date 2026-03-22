---
product: "AI Engineering Harness"
doc_type: "PRD"
status: "📋 PRD In Progress"
created_date: 2026-03-22
last_updated: 2026-03-22
tags: [prd]
---

# AI Engineering Harness — Product Requirements Document

**Status:** 📋 In Progress
**Owner:** Jarod Smith
**Idea Note:** [[AI Engineering Harness]]
**Last Updated:** 2026-03-22

---

## 1. Problem Statement

AI coding agents degrade as they work. The longer a session runs, the more the context window fills with stale diffs, irrelevant conversation history, and accumulated noise. The agent's reasoning quality drops proportionally — it starts making decisions based on outdated information, forgets earlier constraints, contradicts itself, and produces increasingly incoherent output. This is context rot.

Every engineer who has used an AI code agent for anything beyond small, contained tasks has hit the wall: the agent stops being useful and you have to start a fresh session, manually re-establish context, and lose nuance in the handoff. The human becomes the context management layer — which defeats the purpose of automation.

This is not a model quality problem. It's an architecture problem. Single-agent systems are structurally incapable of maintaining coherence on complex, multi-step engineering work.

### Who Has This Problem

Software engineers who want to delegate real implementation work to AI agents — not just autocomplete or single-file edits, but multi-file features, refactors, and architectural changes. These are engineers comfortable with AI tooling who have hit the ceiling of what current single-agent systems can reliably handle.

### Current Alternatives & Why They Fall Short

**Claude Code, Cursor, Copilot, Aider** — All single-agent architectures. Excellent for short, focused tasks. Degrade on anything requiring sustained multi-step reasoning. The user manually manages context by restarting sessions, summarizing state, and breaking work into pieces the agent can handle.

**Devin, OpenHands, SWE-Agent** — More autonomous but still fundamentally single-context. They add tool use and persistence but don't solve the core problem: one agent trying to hold everything in its head at once.

**Manual orchestration** — Some engineers build ad-hoc multi-agent setups with scripts or prompt chains. Functional but brittle, not configurable, and requires significant engineering effort per project.

None of these treat context management as the first-class architectural concern it needs to be.

---

## 2. Goals

### Product Goals

1. **Eliminate context rot** — Complex engineering tasks should be completable without the agent losing coherence, through hierarchical delegation to fresh-context subagents
2. **Give the user a mission control interface** — The user should see what the system is doing, why, and be able to intervene at any point. Not a black box.
3. **Optimize cost via tiered models** — Expensive models make decisions; cheap models execute. Most token spend should be on mini-tier executors.
4. **Keep humans in the loop at the right moments** — Not on every step (that defeats the purpose), but always before costs spiral or the system is stuck

### Non-Goals

- Building an IDE or editor — this orchestrates agents that interact with the user's existing codebase and tools
- Replacing engineers — this is a delegation and orchestration tool, not an autonomous software factory
- Supporting non-engineering use cases in v1 — writing, research, data analysis, etc. may come later but are not in scope
- Building custom models — this is model-agnostic and uses existing provider APIs
- Real-time collaboration (multiple human users) — single-user tool in v1

---

## 3. User Stories

### Must Have (v1)

- As an engineer, I want to describe a feature in natural language and have the system break it down, plan it, and implement it across multiple files — so I can delegate complex work without managing context myself
- As an engineer, I want to see a kanban board showing what the system is working on and where each strategy stands — so I know what's happening without reading logs
- As an engineer, I want to click into a strategy card and see the Planner's reasoning, its tests, and the Executor tasks it has spawned — so I can follow along and catch issues early
- As an engineer, I want the system to ask me for guidance when it's stuck rather than guessing — so I stay in control without babysitting every step
- As an engineer, I want to configure which models are used at each tier — so I can balance cost, speed, and quality for my use case
- As an engineer, I want the Orchestrator to push back on vague requests and ask clarifying questions — so the system doesn't build the wrong thing
- As an engineer, I want the system to validate output against acceptance criteria at every layer before moving forward — so errors are caught early, not after 50 steps
- As an engineer, I want to see a visual representation of what the Orchestrator thinks my app looks like (architecture, UI, data flow) — so I can confirm or correct its understanding before it starts building

### Should Have (v1)

- As an engineer, I want to pause, cancel, or redirect a strategy card mid-flight — so I can course-correct without restarting everything
- As an engineer, I want to connect MCP servers and skills that my agents can use — so the system can interact with my tools, APIs, and services
- As an engineer, I want to see a cost estimate (tokens/dollars) per strategy card and overall — so I can make informed decisions about what to delegate
- As an engineer, I want to save and reuse Orchestrator configurations (model choices, retry budgets, MCP connections) — so I don't have to set up from scratch each time

### Nice to Have (Future)

- As an engineer, I want to share my agent configuration with teammates — so we can standardize how our team uses the tool
- As an engineer, I want to review a diff of all changes before they're applied to my codebase — so I have a final gate before code is written
- As an engineer, I want the system to learn from past sessions and improve its planning — so it gets better at my codebase over time
- As an engineer, I want to run multiple Orchestrator sessions in parallel for different features — so I can parallelize my delegation

---

## 4. Functional Requirements

### Core: Agent Hierarchy

#### Orchestrator

- REQ-01: The Orchestrator is the sole interface between the user and the system. All user communication flows through it.
- REQ-02: The Orchestrator must interpret user requests and ask clarifying questions before planning begins. It must push back on vague or ambiguous requirements.
- REQ-03: The Orchestrator must categorize each request as either **surgical** (route directly to an Executor) or **complex** (requires Planner(s)).
- REQ-04: For complex requests, the Orchestrator must decompose the work into discrete strategies and assign each to a Planner, along with requirements and testable acceptance criteria.
- REQ-05: The Orchestrator must validate Planner output against acceptance criteria before reporting results to the user.
- REQ-06: The Orchestrator must present results to the user and ask for confirmation or change requests before marking a strategy as complete.
- REQ-07: The Orchestrator must surface Planner and Executor questions to the user when the child agent cannot resolve them independently.

#### Planner

- REQ-08: A Planner receives a strategy (requirements + acceptance criteria) from the Orchestrator and produces an implementation plan.
- REQ-09: The Planner must break its plan into sequenced, surgical tasks and define explicit commands and pass/fail expectations for each.
- REQ-10: The Planner must delegate tasks to Executors and run a Ralph Wiggum loop — spawning new Executors on failure until each task passes or the retry budget is exhausted.
- REQ-11: On Executor budget exhaustion (5 failures per task), the Planner must receive a failure summary document (see REQ-16b), synthesize a likely root cause, and revise its approach. Maximum 2 Planner attempts before escalating to the Orchestrator.
- REQ-12: The Planner can ask clarifying questions upward to the Orchestrator.
- REQ-12b: **Planners are stateless across retries.** Each Planner attempt spawns a fresh Planner instance with a fresh context window. On retry, the new Planner receives: the original strategy envelope from the Orchestrator + a failure summary document from the previous attempt. This eliminates context rot at the Planner level.

#### Executor

- REQ-13: An Executor receives a single, well-defined task with explicit expected outcomes. It operates with a fresh context window containing only the information needed for that task.
- REQ-14: Executors perform surgical operations: run a command and summarize output, edit a file, run a test, read and report on a file, etc.
- REQ-15: Executors can ask clarifying questions to their parent (Planner or Orchestrator).
- REQ-16: Executors report pass/fail results back to their parent with a summary of what was done and what happened.
- REQ-16b: **Failure isolation via temp files.** When an Executor fails its acceptance test, it writes a structured failure report to a temporary file (not to the parent's context). On retry, a fresh Executor is spawned — the failure report stays on disk, not in any agent's context. After 5 failures, the Planner reads all failure temp files and synthesizes a summary document for its own retry or escalation. This keeps failure noise out of every agent's context window.

### Core: Context Handoff Protocol

The system treats this as a distributed, non-deterministic, multi-step saga. Distributed systems principles apply throughout: assume failure, enforce idempotency, prefer tools over context, and define compensations for every side effect.

#### Handoff Envelopes

- REQ-17: All inter-agent communication must use a structured envelope schema with typed mechanical fields (task type, file paths, acceptance criteria, idempotency key, retry metadata) and natural language fields for intent and reasoning.
- REQ-18: Handoff envelopes must carry **intent and criteria only** — never file contents, command output, or other state that can be fetched fresh via tools. Context is for *what to do and how to know it's done*. Tools are for *the current state of the world*.
- REQ-19: Agents must read files, run commands, and inspect state themselves via tool calls rather than receiving that information in their context. This ensures they always operate on the most current state and minimizes context window usage.
- REQ-20: Every handoff envelope must include a `non_goals` field explicitly stating what the child agent should NOT do.

#### Saga Coordination & Compensation

- REQ-21: Each strategy card constitutes a saga. The Planner is the saga coordinator. Each Executor task is a saga step.
- REQ-22: Every Executor task that produces side effects must declare a compensation action upfront as part of the task definition. Compensations must fully undo the side effect.
- REQ-23: Example compensations: file edits → `git checkout <file>`; `npm install <pkg>` → `npm remove <pkg> && rm -rf node_modules && rm package-lock.json && npm install`; database migration → rollback migration.
- REQ-23b: **Non-reversible side effects** (sending an email, hitting an external API, publishing, etc.) cannot be compensated. These must be surfaced as an issue on the dashboard and flagged for user review before execution. The Executor must block and wait for user approval.
- REQ-24: On saga failure (Planner exhausts retry budget), the **Planner (saga coordinator) executes compensation actions directly** in reverse order before escalating. Compensations use the Planner's mid-tier intelligence rather than spawning cheap Executors — undoing things correctly matters more than saving tokens.
- REQ-25: Git branches must be used as a saga-level safety net — one branch per strategy card, revertable on full saga failure.

#### File Locking & Concurrency Control

- REQ-25b: The system must enforce **version locking on files** to prevent concurrent Executors from corrupting files with simultaneous edits. When an Executor claims a file for editing, that file is locked until the Executor completes or fails.
- REQ-25c: If a parallel Executor needs a locked file, it must wait or be queued. The Planner is responsible for sequencing tasks that touch the same files to minimize lock contention.
- REQ-25d: Lock state must be visible in the dashboard's card detail view so the user can see which files are currently claimed by which Executor.

#### MCP & Tool Access

- REQ-25e: MCP servers and skills are **access-controlled but default to full access** for all agent tiers. The user can optionally restrict specific tools to specific tiers via configuration (e.g., "only Orchestrator can use the GitHub PR tool").
- REQ-25f: Tool access configuration must be part of the saveable configuration profile (REQ-43).

#### Idempotency & Job Identity

- REQ-26: Every Executor job must carry a unique idempotency key. Re-executing a job with the same key must be safe and produce the same result.
- REQ-27: Idempotency keys must be traceable through the full saga chain: Orchestrator strategy → Planner plan → Executor job. This provides end-to-end observability.

### Core: Ralph Wiggum Loop (Test-Driven Delegation)

- REQ-28: Every delegation — Orchestrator→Planner and Planner→Executor — must include testable acceptance criteria alongside the task description.
- REQ-29: The delegating agent must validate the child's output against these criteria before accepting the result. Validation must use tool calls (run tests, read files, check command output) — not context-based reasoning about what "should" have happened.
- REQ-30: On failure, the delegating agent must retry within budget limits (Executor: 5 attempts, Planner: 2 attempts) before escalating.
- REQ-31: On budget exhaustion, failures must be summarized and sent upward. The Orchestrator must involve the user when Planner-level escalation occurs.

### Core: App Views

The app has two primary views plus a persistent chat panel. The user can switch between views at any time.

#### Kanban View (Execution Pipeline)

- REQ-32: The kanban view must display a board where columns represent pipeline stages (e.g., Planning → Executing → Validating → Complete → Failed/Escalated).
- REQ-33: Cards represent Orchestrator-level strategies assigned to Planners. Each card must show: strategy name, assigned Planner status, current stage, and saga health (active/compensating/failed).
- REQ-34: Clicking a card must open a detail view showing: the Planner's plan, acceptance criteria, Executor tasks (with individual status and idempotency keys), compensation status, and the Planner's reasoning/log.
- REQ-35: The user must be able to see Executor task status in real time as tasks are spawned, run, compensated, and resolved.

#### Design View (Visual Artifact)

- REQ-35b: The design view must integrate the **Pencil MCP server** to render a live visual representation of what the Orchestrator believes the application looks like — its architecture, UI, data flow, or whatever visual artifact is most relevant to the current project.
- REQ-35c: The design view must **update automatically** — the Orchestrator generates and revises design artifacts as a natural part of its workflow, not on user request. As the Orchestrator refines its understanding through conversation, and as Planners/Executors complete work, the design view reflects the current mental model without the user asking for it.
- REQ-35d: The Orchestrator must use the Pencil MCP tools to create and update design artifacts (wireframes, architecture diagrams, component trees, data flow diagrams, etc.) as part of its planning process. This is not optional — visual artifact generation is a core Orchestrator responsibility.
- REQ-35e: The design view serves as a shared visual language between the user and the Orchestrator — the user can reference it to confirm or correct the Orchestrator's understanding before work begins.

#### Chat Panel

- REQ-36: The app must include a persistent chat/conversation panel for the Orchestrator ↔ user dialogue, visible alongside both the kanban and design views.

### Core: Configuration

- REQ-37: The app must have a **dedicated settings view** (not inline) for all configuration. This includes model assignments, retry budgets, MCP connections, and tool access scoping.
- REQ-38: The user must be able to configure model assignments per tier (Orchestrator, Planner, Executor) from a list of supported providers and models.
- REQ-39: The user must be able to configure retry budgets (Executor retry limit, Planner retry limit).
- REQ-40: The user must be able to connect MCP servers and skills that agents can use during execution.
- REQ-41: **API keys are managed via environment variables**, not stored in the app. The app reads from the environment at startup and surfaces which providers are configured/missing in the settings view.

### Core: Dry Run Mode

- REQ-42: The system must support a **dry run mode** where the Orchestrator and Planners produce strategy cards, plans, and task definitions — but Executors do not execute. The user can review the full plan before toggling to live execution.
- REQ-42b: Dry run mode is critical for development and testing of the harness itself. It must be toggleable globally and per-strategy card.

### Core: Storage & Persistence

- REQ-43: All session history, agent logs, saga state, failure reports, and configuration must be persisted in a local **SQLite database**.
- REQ-43b: Failure temp files use **markdown format** for human readability. They are stored on disk during saga execution and cleaned up after the saga completes (success or final failure after escalation).
- REQ-43c: The SQLite database must support querying session history, replaying saga execution timelines, and tracking cost/token metrics over time.

### Should Have

- REQ-44: The user must be able to pause, cancel, or redirect a strategy card from the dashboard. Cancellation must trigger saga compensation for all completed steps.
- REQ-45: The dashboard must display token usage and estimated cost per strategy card and session total.
- REQ-46: Configurations (model assignments, retry budgets, MCP connections, tool access scoping) must be saveable and loadable as named profiles.

---

## 5. Non-Functional Requirements

| Attribute | Requirement |
|-----------|-------------|
| Performance | Executor tasks should spin up within 2 seconds of assignment. Dashboard must update in real time (< 1s latency for status changes). |
| Reliability | Agent failures must be handled gracefully — never crash the app. All failures route through the retry/escalation system. |
| Security | API keys read from environment variables — never stored by the app. No keys transmitted to any server other than the respective model provider. All agent execution is local. |
| Scalability | Must support at least 10 concurrent Executor tasks per session without UI degradation. |
| Usability | An engineer familiar with AI coding tools should be productive within 10 minutes of first launch. No manual/tutorial should be required for basic use. |
| Extensibility | MCP server and skill integration must be pluggable — adding a new tool should not require app changes. |

---

## 6. UX & Design Notes

### User Flow (High Level)

1. User launches the Electron app and sees an empty kanban board + chat panel
2. User types a request into the Orchestrator chat (e.g., "Add user authentication to my Express app with JWT, bcrypt, and role-based access control")
3. Orchestrator asks clarifying questions in the chat ("What roles do you need? Should sessions be stateless JWT or server-side? Do you have an existing user model?")
4. User answers; Orchestrator refines understanding
5. Orchestrator decomposes the work into strategy cards that appear on the kanban board (e.g., "Design auth data model", "Implement JWT middleware", "Add login/register endpoints", "Add role-based route guards", "Write integration tests")
6. Cards move through columns as Planners work: Planning → Executing → Validating
7. User clicks a card to watch the Planner's work — sees the plan, tests, Executor tasks spinning up
8. If a Planner gets stuck, the card moves to an "Needs Input" column and the Orchestrator messages the user in the chat
9. On completion, the Orchestrator summarizes results and asks the user to confirm
10. User reviews, requests changes or approves

### Design Constraints

- The app has two primary views — **Kanban** (execution pipeline) and **Design** (Orchestrator's visual model) — with a persistent **chat panel** alongside both. The user switches between views freely.
- During the early conversation/planning phase, the Design view is likely more relevant — the user and Orchestrator align on what's being built visually. During execution, the Kanban view takes over.
- Real-time updates are essential in both views. Kanban cards moving, Executor tasks resolving, and design artifacts updating should all feel alive.
- The detail view when clicking a kanban card should expose agent reasoning without being overwhelming — progressive disclosure (summary first, expand for full logs/reasoning).

---

## 7. Data & Privacy

- All agent execution happens locally on the user's machine. The app does not phone home.
- API keys are read from environment variables — the app never stores or persists keys. Keys are only sent to their respective provider endpoints.
- Session history, agent logs, and saga state are persisted in a local SQLite database. No data leaves the machine except model API calls.
- The codebase the agents operate on never leaves the user's machine — file reads, edits, and command execution are all local.
- Failure temp files (markdown) are stored on disk during saga execution and cleaned up on saga completion.
- MCP server connections are user-configured and user-controlled.

---

## 8. Success Metrics

| Metric | Target | Notes |
|--------|--------|-------|
| Task completion rate | > 80% of strategies complete without user escalation | Measures whether the retry/escalation system works |
| Context coherence | Zero instances of contradictory or stale-context-based decisions in a session | The core promise — if this fails, nothing else matters |
| Cost efficiency | > 70% of token spend on Executor (mini) tier models | Validates the tiered model hypothesis |
| Time to first value | User gets first working output within 5 minutes of submitting a request | Measures Orchestrator→Planner→Executor pipeline speed |
| User intervention rate | < 3 escalations per complex feature request | Too many = system isn't autonomous enough; zero = suspicious |
| Session length | System maintains coherence through features requiring 20+ file changes | Stretch goal — demonstrates context rot is solved |

---

## 9. Dependencies & Risks

### Dependencies

- **Model provider APIs** — Anthropic, Google, OpenAI must remain accessible with current tool-use capabilities
- **MCP protocol stability** — MCP server integration depends on the protocol remaining stable or the app adapting to changes
- **Pencil MCP server** — Design view depends on Pencil for rendering visual artifacts. Must be bundled or auto-configured as a first-class integration.
- **Electron** — Runtime for the desktop app; brings Chromium overhead but provides cross-platform support
- **Local filesystem access** — Agents need to read/write the user's codebase and execute commands locally

### Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Context handoff between layers loses critical information | High | High | Define a structured handoff schema; test empirically with real engineering tasks; iterate on the protocol |
| Mini models aren't reliable enough for surgical execution | Medium | High | Allow per-task model overrides; the Planner can request a stronger model for tricky tasks |
| Retry loops burn tokens on fundamentally broken plans | Medium | High | Hard budget limits + failure summarization ensure escalation happens before costs spiral |
| Model provider API changes break tool-use flows | Medium | Medium | Abstract provider-specific logic behind a common interface; use SDKs where available |
| Electron app performance degrades with many concurrent agents | Medium | Medium | Limit concurrency; use web workers for agent management; lazy-render executor detail views |
| Users don't trust the system enough to delegate complex work | Medium | High | Transparency is the product — the kanban board and drill-down views exist specifically to build trust |

---

## 10. Open Questions

_Carried forward from idea note and brainstorming — resolved items marked, remaining items need answers during spec or early development._

**Resolved:**
- [x] ~~What's the context handoff protocol?~~ → Structured envelope schema (typed fields + NL). Intent and criteria only — no file contents or state. Agents fetch current state via tools. Tools over context everywhere.
- [x] ~~How does the system interact with version control?~~ → Git branch per strategy card (saga boundary). Revert branch on full saga failure.
- [x] ~~What's the Planner persistence model?~~ → Fresh Planner on every retry. Receives original strategy envelope + failure summary doc. No carried-over context.
- [x] ~~How are MCP servers and skills scoped across tiers?~~ → Access-controlled, defaults to full access for all tiers. User can optionally restrict specific tools to specific tiers.
- [x] ~~How does Executor escalation work without polluting the parent's context?~~ → Failure reports written to temp files on disk, not passed into any agent's context. Planner reads temp files via tool call to synthesize summary. Orchestrator receives a synthesized summary, not raw failure logs.
- [x] ~~How does the system handle conflicting outputs from parallel Executors on the same files?~~ → Version locking on files. Executor claims a file lock before editing; concurrent Executors wait or queue. Planner sequences tasks to minimize contention.

- [x] ~~Configuration UI?~~ → Dedicated settings view.
- [x] ~~API key management?~~ → Environment variables. App reads from env at startup, surfaces status in settings.
- [x] ~~Dry run mode?~~ → Yes. Orchestrator and Planners produce full plans, Executors don't execute. Toggleable globally and per-card. Critical for developing and testing the harness itself.
- [x] ~~Local storage format?~~ → SQLite database for session history, agent logs, saga state, and metrics. Failure temp files are markdown on disk, cleaned up after saga completion.
- [x] ~~Non-reversible side effect compensations?~~ → Surface as an issue, flag for user review. Executor blocks and waits for user approval before executing non-reversible actions.
- [x] ~~Who runs compensations?~~ → The Planner (saga coordinator) directly. Undoing things correctly requires mid-tier intelligence, not cheap executors.
- [x] ~~Temp file format and lifecycle?~~ → Markdown format. Cleaned up after saga completes (success or final escalation).

**Remaining for Spec:**
- [ ] Define the exact envelope TypeScript types for Orchestrator→Planner and Planner→Executor handoffs
- [ ] Define the SQLite schema (tables for sessions, sagas, tasks, logs, metrics)
- [ ] Define the failure report markdown structure
- [ ] Define the file locking mechanism (in-process locks, lock files on disk, or DB-backed)

---

## 11. Appendix

### Reference: Agent Hierarchy

```
User
  ↕ (chat)
Orchestrator [high-tier model]
  │
  ├── Strategy Card A → Planner [mid-tier model]
  │     ├── Task 1 → Executor [mini model]
  │     ├── Task 2 → Executor [mini model]
  │     └── Task 3 → Executor [mini model]
  │
  ├── Strategy Card B → Planner [mid-tier model]
  │     ├── Task 1 → Executor [mini model]
  │     └── Task 2 → Executor [mini model]
  │
  └── Surgical Task → Executor [mini model]  (bypasses Planner)
```

### Reference: Retry & Escalation Flow

```
Executor fails acceptance test
  → writes failure report to temp file
  → fresh Executor spawns with same task (failure report stays on disk, NOT in context)
  → retry up to 5 attempts
  → on 5th failure: Planner reads all 5 failure temp files, synthesizes summary

Fresh Planner spawns (stateless — no context from previous attempt)
  → receives: original strategy envelope + failure summary document
  → synthesizes likely root cause
  → revises plan, delegates to new Executors
  → on 2nd Planner failure: summarize → escalate to Orchestrator

Orchestrator receives escalation
  → summarizes the issue for the user
  → asks user for guidance
  → user provides direction → Orchestrator re-delegates with new context
```

### Reference: Model Tier Examples (as of March 2026)

| Tier | Anthropic | Google | OpenAI |
|------|-----------|--------|--------|
| High (Orchestrator) | Opus Extended | Gemini 3.1 High | GPT 5.4 Highest |
| Mid (Planner) | Sonnet | Gemini 3.1 Pro | GPT 5.4 Med |
| Mini (Executor) | Haiku | Gemini 3 Flash | GPT 5.4 Mini |

### Related

- [[AI Engineering Harness]] — Original idea note
- Worth studying: Claude Code subagent model, Devin, OpenHands, SWE-Agent, Aider
