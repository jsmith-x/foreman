# Card Format

Inspect the repository before editing cards. Do not assume every repo uses the same structure.

Observed in `/home/j/code/foreman` on 2026-03-22:

- board root: `.devtool/`
- feature cards: `.devtool/features/*.md`
- done cards: `.devtool/features/done/*.md`

Observed frontmatter shape:

```yaml
---
id: "sample-card-2026-03-22"
status: "todo"
priority: "high"
assignee: null
dueDate: "2026-03-29"
created: "2026-03-22T19:22:01.168Z"
modified: "2026-03-22T19:23:01.454Z"
completedAt: null
labels: ["front-end"]
order: "a0"
---
```

Observed status values:

- `backlog`
- `todo`
- `in-progress`
- `review`
- `done`

Observed conventions:

- cards use YAML frontmatter plus a markdown heading body
- `done` cards live in a `done/` subdirectory
- `completedAt` is populated for `done` cards and `null` otherwise
- `order` is a string, not a number

When the user says `.devtools` but the repo contains `.devtool`, prefer the directory that exists and note the mismatch briefly.
