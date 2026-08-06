# Copilot instructions for {{PROJECT_NAME}}

This repo uses **cognex**. Before generating or editing code:

1. Read `context/project-overview.md` and `context/architecture.md` for
   scope, stack, and conventions — don't guess at project structure.
2. Check `context/ui-tokens.md` / `context/ui-rules.md` before writing any
   UI code — use existing tokens, don't invent new colors/spacing inline.
3. Check `context/ui-registry.md` before creating a new component — reuse
   or extend an existing one if something close already exists.
4. Follow `context/code-standards.md` for naming and commit style.

For anything beyond a trivial change, prefer the fuller lifecycle process
described in `agent/skills/` (architecture → review → remember/recover →
imprint) rather than editing code directly.

Never mark items in `context/progress-tracker.md` as `approved: yes` —
that field is reserved for human sign-off.
