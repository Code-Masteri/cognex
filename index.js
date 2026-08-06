/**
 * cognex
 * Programmatic API. Most people should just use the CLI:
 *   npx cognex init
 *
 * This export exists for tooling that wants to trigger a scaffold
 * or a verify pass from a script instead of a shell.
 */
export { scaffold } from './bin/lib/scaffold.js';
export { verify } from './bin/lib/verify.js';
export { commit, installHook } from './bin/lib/commit.js';
