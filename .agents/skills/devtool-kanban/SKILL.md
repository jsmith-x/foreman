---
name: devtool-kanban
description: Work with kanban cards stored as markdown files in a repo-local .devtool or .devtools folder. Use this skill when the user wants to inspect board state, create cards, move cards between statuses, or update frontmatter fields such as status, priority, assignee, labels, dueDate, modified, and completedAt.
---

# Devtool Kanban

Use this skill for repositories that track kanban cards as markdown files under `.devtool/` or `.devtools/`.

## Workflow

1. Locate the board folder. Prefer the directory that actually exists:
   - `.devtool`
   - `.devtools`
2. Inspect the card set before editing. Use `find` or `rg --files` to map card paths and statuses.
3. Read one or two representative cards to confirm the frontmatter schema used in this repo.
4. Preserve the existing schema and field order when editing.
5. Update both filesystem location and frontmatter when status changes require it.

## Card Model

Cards are markdown files with YAML frontmatter followed by a markdown body.

Preserve these fields when they exist:
- `id`
- `status`
- `priority`
- `assignee`
- `dueDate`
- `created`
- `modified`
- `completedAt`
- `labels`
- `order`

General rules:
- Keep `id` stable unless the user explicitly asks to rename the card.
- Always refresh `modified` to the current UTC ISO-8601 timestamp when changing a card.
- Set `completedAt` to `null` for non-done cards unless the repo uses a different convention.
- Set `completedAt` when moving a card to `done`.
- Preserve the markdown body after frontmatter.
- Do not invent extra frontmatter keys unless the repository already uses them.

## Status And Paths

Infer the active board conventions from the repo, not from memory. In this repo:
- feature cards live under `.devtool/features/`
- done cards live under `.devtool/features/done/`
- status values observed include `backlog`, `todo`, `in-progress`, `review`, and `done`

When moving a card:
- update `status`
- update `modified`
- update `completedAt` if needed
- move the file if the destination column is represented by a different directory

## Common Tasks

### Summarize board state

- list card files
- read frontmatter
- group by `status`, directory, assignee, priority, or label as requested

### Create a card

- match the existing filename pattern
- copy the repo's frontmatter shape
- initialize nullable fields with `null`
- add a short markdown body only if the repo already does so or the user asks for it

### Update a card

- edit the smallest possible set of fields
- keep YAML formatting consistent with nearby cards
- preserve arrays such as `labels`

### Close or reopen a card

- for close: set `status: "done"`, set `completedAt`, and move into the done directory if the repo uses one
- for reopen: move out of the done directory, set a non-done `status`, and reset `completedAt: null`

## Validation

After edits:
- re-read the changed file
- confirm frontmatter is valid YAML
- confirm the path matches the new status
- confirm timestamps changed as intended

## References

If you need the current repo's exact card schema or status mapping, read [references/card-format.md](references/card-format.md).
