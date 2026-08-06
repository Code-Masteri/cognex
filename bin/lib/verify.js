import fs from 'fs-extra';
import path from 'node:path';
import chalk from 'chalk';

const TRACKER_PATH = path.join('context', 'progress-tracker.md');

// Matches lines like:
// - [x] Google OAuth login — tested: yes — approved: yes
// - [ ] Job matching score — tested: no — approved: no
const ITEM_RE = /^-\s*\[( |x|X)\]\s*(.+?)(?:\s*—\s*tested:\s*(yes|no))?(?:\s*—\s*approved:\s*(yes|no))?\s*$/;

function parseTracker(content) {
  const lines = content.split('\n');
  const items = [];
  let currentPhase = 'Unphased';

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(.*)/);
    if (headingMatch) {
      currentPhase = headingMatch[1].trim();
      continue;
    }
    const m = line.match(ITEM_RE);
    if (m) {
      items.push({
        phase: currentPhase,
        done: m[1].toLowerCase() === 'x',
        text: m[2].trim(),
        tested: m[3] ?? null, // 'yes' | 'no' | null (not annotated)
        approved: m[4] ?? null,
        raw: line,
      });
    }
  }
  return items;
}

/**
 * The whole point of the loop:
 * an item cannot be "done" without being tested, and cannot be
 * treated as safe-to-build-on without being approved by a human.
 * This is what stops an agent from marking its own homework.
 */
function audit(items) {
  const errors = [];
  const warnings = [];

  for (const item of items) {
    if (item.done && item.tested !== 'yes') {
      errors.push(`"${item.text}" is checked off but not marked "tested: yes". An agent may be claiming completion without proof.`);
    }
    if (item.done && item.tested === 'yes' && item.approved !== 'yes') {
      warnings.push(`"${item.text}" is tested but not yet "approved: yes" — waiting on your sign-off before it's a safe baseline.`);
    }
    if (!item.done && (item.tested === 'yes' || item.approved === 'yes')) {
      warnings.push(`"${item.text}" is marked tested/approved but the checkbox isn't ticked — inconsistent state, please reconcile.`);
    }
  }

  return { errors, warnings };
}

export async function verify({ targetDir = process.cwd() } = {}) {
  const trackerPath = path.join(targetDir, TRACKER_PATH);
  const exists = await fs.pathExists(trackerPath);

  if (!exists) {
    return {
      ok: false,
      fatal: true,
      message: `No ${TRACKER_PATH} found. Run "cognex init" first, or check you're in the project root.`,
    };
  }

  const content = await fs.readFile(trackerPath, 'utf8');
  const items = parseTracker(content);
  const { errors, warnings } = audit(items);

  const total = items.length;
  const done = items.filter((i) => i.done).length;
  const approved = items.filter((i) => i.approved === 'yes').length;

  return {
    ok: errors.length === 0,
    fatal: false,
    total,
    done,
    approved,
    errors,
    warnings,
    items,
  };
}

export function printVerifyResult(result) {
  if (result.fatal) {
    console.log(chalk.red(`\n✘ ${result.message}`));
    return;
  }

  console.log(chalk.bold('\ncognex verify'));
  console.log(chalk.dim('─'.repeat(40)));
  console.log(`Items tracked   : ${result.total}`);
  console.log(`Marked done     : ${result.done}`);
  console.log(`Human-approved  : ${result.approved}`);

  if (result.errors.length) {
    console.log(chalk.red(`\n✘ ${result.errors.length} problem(s) — an agent may be lying about progress:`));
    for (const e of result.errors) console.log(chalk.red('  • ') + e);
  }

  if (result.warnings.length) {
    console.log(chalk.yellow(`\n⚠ ${result.warnings.length} item(s) awaiting your review:`));
    for (const w of result.warnings) console.log(chalk.yellow('  • ') + w);
  }

  if (!result.errors.length && !result.warnings.length && result.total > 0) {
    console.log(chalk.green('\n✔ Tracker is internally consistent. Nothing is marked done without proof.'));
  }

  if (result.total === 0) {
    console.log(chalk.dim('\nNo checklist items found yet. Add some to context/progress-tracker.md using:'));
    console.log(chalk.dim('  - [ ] Feature name — tested: no — approved: no'));
  }

  console.log(
    result.ok
      ? chalk.green('\nExit: OK\n')
      : chalk.red('\nExit: FAILED (non-zero exit code — safe to use in CI / pre-commit)\n')
  );
}
