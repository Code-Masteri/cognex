<!--
  COGNEX SHELL — architecture.md
  This is the technical ground truth. If code and this file disagree,
  that's a bug in one of the two — flag it, don't silently pick one.
-->

# {{PROJECT_NAME}} — Architecture

## Stack

- Frontend: {{STACK_FRONTEND}}
- Database: {{STACK_DATABASE}}
- Auth: {{STACK_AUTH}}
- Hosting: {{STACK_HOSTING}}

## Directory Conventions

```
TBD — e.g.
app/            → Next.js routes
components/     → shared UI, one component per file
lib/            → server-side logic, API clients
lib/db/         → database queries only, no business logic here
```

## Data Models

TBD — for each table/collection: name, columns/fields, relationships,
who is allowed to write to it, and any invariants that must never break.

Example format:

### `profiles`
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| ... | ... | ... |

**Invariant:** only modified via the profile edit form or resume "Extract"
flow — never by any background agent job.

## External Services / APIs

TBD — every third-party API this project calls, what it's used for, and
where the credentials live. Agents should check here before assuming an
API exists or guessing at its shape.

## Environment Variables

TBD — list required env vars (names only, never values) and what breaks
without each one.

## Known Constraints

TBD — hard technical limits the agent must respect (rate limits, quotas,
things that are deliberately NOT abstracted yet, etc.)
