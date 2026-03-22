import type Database from "better-sqlite3";

const statements = [
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL,
    project_path TEXT NOT NULL,
    config_profile TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS sagas (
    id TEXT PRIMARY KEY,
    session_id TEXT,
    strategy_name TEXT NOT NULL,
    status TEXT NOT NULL,
    branch_name TEXT NOT NULL,
    attempt INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    envelope TEXT NOT NULL,
    dry_run INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    saga_id TEXT NOT NULL,
    planner_attempt INTEGER NOT NULL,
    sequence INTEGER NOT NULL,
    status TEXT NOT NULL,
    action_type TEXT NOT NULL,
    instruction TEXT NOT NULL,
    target_files TEXT,
    expected_outcome TEXT NOT NULL,
    verification TEXT NOT NULL,
    compensation TEXT,
    is_reversible INTEGER NOT NULL DEFAULT 1,
    attempt INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    result_summary TEXT,
    failure_report_path TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS file_locks (
    file_path TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    saga_id TEXT NOT NULL,
    locked_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS agent_logs (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    saga_id TEXT,
    task_id TEXT,
    agent_tier TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload TEXT NOT NULL,
    tokens_in INTEGER,
    tokens_out INTEGER,
    model TEXT,
    provider TEXT,
    cost_usd REAL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS config_profiles (
    name TEXT PRIMARY KEY,
    orchestrator_model TEXT NOT NULL,
    planner_model TEXT NOT NULL,
    executor_model TEXT NOT NULL,
    executor_retry_limit INTEGER NOT NULL DEFAULT 5,
    planner_retry_limit INTEGER NOT NULL DEFAULT 2,
    mcp_servers TEXT NOT NULL,
    tool_access_rules TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`
];

export function initializeSchema(db: Database.Database) {
  for (const statement of statements) {
    db.prepare(statement).run();
  }
}
