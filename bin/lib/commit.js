import { execSync } from 'node:child_process';
import fs from 'fs-extra';
import path from 'node:path';
import chalk from 'chalk';
import { verify } from './verify.js';

const ALLOWED_TYPES = ['feat', 'fix', 'refactor', 'docs', 'test', 'chore', 'style', 'perf', 'build', 'ci'];

function sh(cmd, opts = {}) {
  return execSync(cmd, { stdio: 'pipe', encoding: 'utf8', ...opts });
}

function isGitRepo(dir) {
  try {
    sh('git rev-parse --is-inside-work-tree', { cwd: dir });
    return true;
  } catch {
    return false;
  }
}

function hasStagedOrUnstagedChanges(dir) {
  try {
    const status = sh('git status --porcelain', { cwd: dir });
    return status.trim().length > 0;
  } catch {
    return false;
  }
}

/**
 * cognex does not invent commit messages for you — that's the agent's job,
 * since it's the one that knows what it changed. This function's job is
 * to be the gate: refuse to commit if the tracker says something untested
 * is being claimed as done, and enforce a real conventional-commit format
 * instead of "fixed stuff" or "wip".
 */
export async function commit({
  type,
  scope,
  message,
  targetDir = process.cwd(),
  skipVerify = false,
} = {}) {
  if (!isGitRepo(targetDir)) {
    return { ok: false, reason: 'Not a git repository. Run "git init" first.' };
  }

  if (!ALLOWED_TYPES.includes(type)) {
    return {
      ok: false,
      reason: `Invalid type "${type}". Use one of: ${ALLOWED_TYPES.join(', ')}`,
    };
  }

  if (!message || !message.trim()) {
    return { ok: false, reason: 'Commit message is required (--message "...").' };
  }

  if (!hasStagedOrUnstagedChanges(targetDir)) {
    return { ok: false, reason: 'Nothing to commit — working tree is clean.' };
  }

  if (!skipVerify) {
    const result = await verify({ targetDir });
    if (!result.fatal && !result.ok) {
      return {
        ok: false,
        reason: 'Blocked by "cognex verify" — progress-tracker.md has unproven "done" items. Fix those first, or pass --no-verify to override (not recommended).',
        verifyResult: result,
      };
    }
  }

  const subject = scope ? `${type}(${scope}): ${message.trim()}` : `${type}: ${message.trim()}`;

  sh('git add -A', { cwd: targetDir });
  sh(`git commit -m ${JSON.stringify(subject)}`, { cwd: targetDir });

  const hash = sh('git rev-parse --short HEAD', { cwd: targetDir }).trim();

  return { ok: true, hash, subject };
}

const HOOK_MARKER = '# cognex-pre-commit-hook';

const HOOK_SCRIPT = `#!/bin/sh
${HOOK_MARKER}
# Installed by "cognex init --hooks". Blocks commits when
# context/progress-tracker.md claims something is done without proof.
#
# Prefers a local install (npm install --save-dev cognex-cli) so this
# never needs the network on every commit. Falls back to npx otherwise.
if [ -x "./node_modules/.bin/cognex" ]; then
  ./node_modules/.bin/cognex verify
else
  npx --yes cognex-cli verify
fi
if [ $? -ne 0 ]; then
  echo ""
  echo "Commit blocked by cognex verify. Fix context/progress-tracker.md or run 'git commit --no-verify' to override."
  exit 1
fi
`;

export async function installHook({ targetDir = process.cwd() } = {}) {
  if (!isGitRepo(targetDir)) {
    return { ok: false, reason: 'Not a git repository. Run "git init" first.' };
  }

  const hookPath = path.join(targetDir, '.git', 'hooks', 'pre-commit');
  const exists = await fs.pathExists(hookPath);

  if (exists) {
    const current = await fs.readFile(hookPath, 'utf8');
    if (!current.includes(HOOK_MARKER)) {
      return {
        ok: false,
        reason: 'A pre-commit hook already exists and was not created by cognex. Not overwriting it — merge manually.',
      };
    }
  }

  await fs.writeFile(hookPath, HOOK_SCRIPT, { mode: 0o755 });
  await fs.chmod(hookPath, 0o755);

  return { ok: true, hookPath };
}

export function printCommitResult(result) {
  if (!result.ok) {
    console.log(chalk.red(`\n✘ ${result.reason}`));
    if (result.verifyResult) {
      for (const e of result.verifyResult.errors) console.log(chalk.red('  • ') + e);
    }
    return;
  }
  console.log(chalk.green(`\n✔ Committed ${result.hash}`));
  console.log(chalk.dim('  ' + result.subject));
}
