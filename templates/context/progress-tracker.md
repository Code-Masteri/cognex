<!--
  COGNEX SHELL — progress-tracker.md
  This is the file `cognex verify` reads. Format matters — follow it
  exactly or the verifier can't parse your checklist.

  FORMAT (one line per item):
  - [ ] Feature description — tested: no — approved: no
  - [x] Feature description — tested: yes — approved: yes

  RULES an agent must follow:
  1. Never check a box ([x]) without setting "tested: yes" on the same line.
     If you haven't verified it runs/passes, it isn't done — leave it [ ].
  2. Never set "approved: yes" yourself. Only the human sets that, after
     reviewing the change. This is the human sign-off gate.
  3. Group items under "## Phase" headings so the tracker reads like a
     real roadmap, not a flat dump.
  4. Run `npx cognex verify` after updating this file — it will
     catch inconsistencies (done-but-untested, tested-but-unapproved, etc.)
-->

# {{PROJECT_NAME}} — Progress Tracker

## Phase 0: Setup

- [ ] Repo initialized — tested: no — approved: no
- [ ] Environment variables documented in context/architecture.md — tested: no — approved: no
- [ ] Auth wired up end to end — tested: no — approved: no

## Phase 1: Core Feature

- [ ] TBD — tested: no — approved: no

## Phase 2: Polish

- [ ] TBD — tested: no — approved: no
