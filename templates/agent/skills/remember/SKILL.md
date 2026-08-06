# Skill: /remember

**When to run this:** right after solving a bug or gotcha that took real
effort to track down — especially anything involving a third-party API,
an easy-to-miss config setting, or a mistake you could plausibly repeat.

## What the agent must do, in order

1. Write a short entry (3–6 lines max) describing:
   - What broke, and the symptom (what it looked like on the surface)
   - The actual root cause
   - The fix
2. File it in the right place:
   - Library/API-specific gotcha → append to the relevant entry in
     `context/library-docs.md`
   - General project gotcha (naming, config, environment) →
     `context/code-standards.md` under a "Lessons Learned" section
3. Keep it terse. This file is read by an agent before every future task —
   bloated entries get skimmed and ignored. One clear paragraph beats a
   detailed post-mortem.

## Why this exists

Without this, the same bug gets rediscovered from scratch every few weeks
because each new session starts with a clean slate. This is the project's
long-term memory for "we already learned this the hard way."
