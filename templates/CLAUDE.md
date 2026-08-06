# {{PROJECT_NAME}} — Agent Instructions (Claude Code)

This project uses **cognex** for persistent context and an agent
lifecycle system. Read this before doing anything else.

## Always read first

- `context/project-overview.md` — what this project is and isn't
- `context/architecture.md` — stack, data model, conventions
- `context/progress-tracker.md` — what's done, tested, and approved

## Lifecycle skills — use these, don't freelance the process

| Trigger | Skill |
|---|---|
| Before any complex/multi-file task | `agent/skills/architecture/SKILL.md` |
| Right after implementing something | `agent/skills/review/SKILL.md` |
| After solving a tricky bug | `agent/skills/remember/SKILL.md` |
| When something that worked now breaks | `agent/skills/recover/SKILL.md` |
| After a major feature/UI milestone | `agent/skills/imprint/SKILL.md` |

## Hard rules

1. Never mark a `context/progress-tracker.md` item `approved: yes` — that
   field is human-only.
2. Never check `[x]` without also setting `tested: yes` on the same line,
   and never set `tested: yes` without having actually run the code.
3. Never silently touch files outside the current task's stated scope.
4. If a request conflicts with "Features Out of Scope" in
   `project-overview.md`, say so before proceeding.
5. Run `npx cognex verify` after updating the tracker.
