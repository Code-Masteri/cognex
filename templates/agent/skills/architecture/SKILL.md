# Skill: /architecture

**When to run this:** before starting any task that touches more than one
file, changes the data model, or adds a new dependency. Skip it for trivial
one-line fixes.

## What the agent must do, in order

1. Read `context/project-overview.md` and `context/architecture.md` in full.
   Do not proceed on partial context.
2. Check `context/progress-tracker.md` — is this task already in progress
   or already marked done elsewhere? Don't duplicate work.
3. Check `context/ui-registry.md` (if UI is involved) — does a component
   for this already exist?
4. Write a plan into `context/build-plan.md` using its template: what will
   change, which files will be touched, which files will explicitly NOT be
   touched, and any open questions or risks.
5. Stop. Present the plan to the human. Do not write implementation code
   until the human replies with approval.

## Why this exists

This is the single highest-leverage step in the whole system. Most AI
regressions happen because an agent starts editing before it has read the
existing architecture — it "fixes" one thing by breaking an assumption
somewhere else. A five-minute plan review costs far less than a rollback.

## Output format for build-plan.md

Keep it short and concrete — a human should be able to approve or reject
it in under a minute. If the plan is longer than a screen, the task is
probably too big and should be split.
