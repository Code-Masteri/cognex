# Skill: /review

**When to run this:** immediately after implementing a feature or fix that
went through `/architecture` first, before telling the human it's done.

## What the agent must do, in order

1. Diff the actually-modified files against `context/build-plan.md`'s
   "Files this will touch" / "will NOT touch" lists. Flag any mismatch —
   don't silently accept scope creep, including your own.
2. Check modified UI code against `context/ui-rules.md` and
   `context/ui-tokens.md` — no invented colors, spacing, or layout patterns.
3. Check modified code against `context/code-standards.md`.
4. Actually run/exercise the change (start the dev server, hit the route,
   run the test) — do not claim something works from reading the code alone.
5. Update `context/progress-tracker.md`:
   - Check the box `[x]` **only if** you just verified it in step 4.
   - Set `tested: yes` **only if** step 4 actually happened this session.
   - Leave `approved: no` — that field is human-only, never set by an agent.
6. Commit the verified change with a conventional-commit message:
   `npx cognex commit --type <feat|fix|refactor|...> --scope <area> -m "<message>"`
   This is gated on `cognex verify` — it will refuse to commit if the
   tracker still has unproven "done" items, so step 5 must be honest.
7. Report back to the human: what changed, what you tested and how, and
   anything that deviated from the original build plan.

## Why this exists

This is the step that turns "I think this works" into "I verified this
works." An agent that skips straight from writing code to claiming
completion is exactly how silent regressions creep in. The human should
never have to re-derive whether something was actually tested — it should
be right there in the tracker.
