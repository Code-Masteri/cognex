# Skill: /recover

**When to run this:** when something that used to work is now broken, or
a regression is suspected.

## What the agent must do, in order

1. Do NOT immediately start editing code. First isolate the failure:
   - What is the exact symptom? (error message, wrong output, crash — be
     specific, don't paraphrase)
   - When did it last work? Check git log / recent commits for the
     smallest set of changes between "last known good" and now.
2. Diff against the last approved baseline (the most recent commit where
   the relevant `context/progress-tracker.md` items were `approved: yes`).
3. Form a hypothesis for the root cause before touching any file. State it
   out loud to the human if the fix isn't obvious.
4. Propose the smallest possible fix that addresses the root cause —
   not a rewrite, not "while I'm in here" cleanup. Scope creep during a
   recovery is how a second regression gets introduced on top of the first.
5. After the fix, run `/review` before marking anything done again.

## Why this exists

Panic-fixing under pressure is exactly when agents (and humans) touch
unrelated files "just in case," which is how a single regression turns
into three. This skill exists to force isolation before action.
