<!--
  COGNEX SHELL — code-standards.md
  Directory conventions and error-handling protocol. This is what `/review`
  checks modified files against.
-->

# {{PROJECT_NAME}} — Code Standards

## Naming Conventions

TBD — files, components, functions, DB tables/columns.

## Error Handling

TBD — how are errors surfaced to the user vs logged vs thrown? Is there
a standard error boundary / toast pattern?

## Commit Style

Prefer small, scoped commits over one giant commit per feature:

```
feat(auth): add login page
feat(auth): add JWT middleware
fix(auth): refresh token bug
test(auth): add auth tests
docs(auth): explain refresh flow
```

## Testing Expectations

TBD — what counts as "tested" before a progress-tracker.md item can be
checked off? (e.g. manual click-through, unit test, both?)

## What Agents Must Never Do Without Asking

- Touch files outside the scope of the current task
- Change the data model
- Add a new external dependency
- Mark a progress-tracker.md item "approved: yes" (human-only)
