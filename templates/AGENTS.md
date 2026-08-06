<!-- BEGIN:cognex-agent-rules -->
# {{PROJECT_NAME}} — Agent Rules

This file follows the AGENTS.md convention read by most coding agents
(Codex, Cursor, Aider, and others) as a project-wide instruction file,
in addition to any tool-specific file (CLAUDE.md, .cursor/rules/, etc.)
this project also ships.

<!-- If your stack includes a framework prone to fast-moving breaking
     changes (Next.js App Router, React Server Components, etc.), keep
     a block like this so the agent doesn't trust stale training data
     over what's actually installed. Delete if not applicable. -->
## This project's framework may not match your training data
Check the installed version against your knowledge before assuming an
API, convention, or file structure. When in doubt, check
`node_modules/<package>/README.md` or the changelog for the installed
version, and heed any deprecation notices you find there.
<!-- END:cognex-agent-rules -->

## Read Before Anything Else

Read in this exact order before writing any code:

1. `context/project-overview.md`
2. `context/architecture.md`
3. `context/ui-tokens.md`
4. `context/ui-rules.md`
5. `context/ui-registry.md`
6. `context/code-standards.md`
7. `context/library-docs.md`
8. `context/build-plan.md`
9. `context/progress-tracker.md`

## Rules That Never Change

- Never hardcode hex values or raw utility color classes — use
  `context/ui-tokens.md`. If something's missing there, add it first.
- Update `context/progress-tracker.md` and `context/ui-registry.md`
  after every feature, not at the end of a session.
- Before using any third-party library: check for an installed skill /
  docs for it first, then check `context/library-docs.md` for
  project-specific rules and known gotchas.
- Never check a `progress-tracker.md` item `[x]` without `tested: yes`
  on the same line, and never write `approved: yes` yourself — that
  field is human-only.
- If the same problem persists after one corrective attempt, stop and
  run the `/recover` skill instead of trying a third variation blind.
- After a verified change, commit it with:
  `npx cognex commit --type <type> --scope <scope> -m "<message>"`
  — this is gated on `cognex verify` passing, so it will refuse to
  commit if the tracker claims something untested is done.

## Available Skills

Full instructions live in `agent/skills/<name>/SKILL.md`.

| Skill | When to run it |
|---|---|
| `architecture` | Before any complex/multi-file feature. Plan before building. |
| `review` | Right after implementing something, before calling it done. |
| `remember` | After solving a bug that took real effort to track down. |
| `recover` | When something that worked before is now broken. |
| `imprint` | After a major feature or UI milestone ships. |

## Commit Discipline

Small, scoped, conventional commits — not one giant commit per feature:

```
feat(auth): add login page
feat(auth): add JWT middleware
fix(auth): refresh token bug
test(auth): add auth tests
docs(auth): explain refresh flow
```

Run `npx cognex commit --type feat --scope auth -m "add login page"`
after each verified piece of work rather than batching everything into
one commit at the end of a session.
