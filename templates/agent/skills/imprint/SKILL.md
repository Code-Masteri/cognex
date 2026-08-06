# Skill: /imprint

**When to run this:** after completing a major feature or UI milestone —
something big enough that future tasks will build on top of it.

## What the agent must do, in order

1. Update `context/progress-tracker.md` — confirm every item from this
   milestone is `tested: yes`, and ask the human to mark `approved: yes`
   for anything that's ready to be treated as a stable baseline.
2. Update `context/ui-registry.md` with any new reusable components created
   during this milestone (name, path, props, where it's used).
3. Update `context/architecture.md` if the data model or directory
   structure changed.
4. Run `npx cognex verify` and resolve anything it flags before
   considering the milestone closed.
5. Write a one-paragraph summary of what this milestone locked in, and
   what the new stable baseline assumes going forward — this is what the
   next `/architecture` pass will read before planning the next feature.
6. Commit the milestone: `npx cognex commit --type feat --scope <area> -m "<milestone summary>"`.
   This is a good point to also tag a release if it matches a real
   version bump — see the versioning section of the main README.

## Why this exists

This is the "save point." Without it, the project's documented state
slowly diverges from its actual state, and every future `/architecture`
step starts from stale information. `/imprint` is what keeps
`context/` trustworthy as ground truth instead of becoming aspirational
documentation nobody updates.
