#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import prompts from 'prompts';
import path from 'node:path';
import { scaffold, printScaffoldResult, STACKS } from './lib/scaffold.js';
import { verify, printVerifyResult } from './lib/verify.js';
import { commit, installHook, printCommitResult } from './lib/commit.js';

const program = new Command();

program
  .name('cognex')
  .description('Scaffold a persistent context + agent lifecycle system for AI-assisted full-stack projects')
  .version('1.0.0');

program
  .command('init')
  .description('Scaffold context/, design/, agent/skills/, and AGENTS.md into the current project')
  .option('-n, --name <projectName>', 'project name (defaults to current folder name)')
  .option('-s, --stack <stackKey>', `stack preset: ${Object.keys(STACKS).join(', ')}`)
  .option('-f, --force', 'overwrite existing files', false)
  .option('-y, --yes', 'skip prompts, use defaults/flags only', false)
  .option('--hooks', 'also install a git pre-commit hook that blocks unproven "done" commits', false)
  .action(async (opts) => {
    console.log(chalk.bold.cyan('\ncognex init'));

    let { name, stack } = opts;

    if (!opts.yes) {
      const answers = await prompts([
        {
          type: name ? null : 'text',
          name: 'name',
          message: 'Project name?',
          initial: path.basename(process.cwd()),
        },
        {
          type: stack ? null : 'select',
          name: 'stack',
          message: 'Stack preset?',
          choices: Object.entries(STACKS).map(([key, v]) => ({ title: v.label, value: key })),
        },
      ]);
      name = name ?? answers.name;
      stack = stack ?? answers.stack;
      if (!name && !answers.name) {
        console.log(chalk.red('Cancelled.'));
        process.exit(1);
      }
    }

    const result = await scaffold({
      projectName: name || path.basename(process.cwd()),
      stackKey: stack || 'custom',
      force: opts.force,
    });

    printScaffoldResult(result);

    if (opts.hooks) {
      const hookResult = await installHook({});
      if (hookResult.ok) {
        console.log(chalk.green(`\n✔ Installed pre-commit hook at ${hookResult.hookPath}`));
      } else {
        console.log(chalk.yellow(`\n⚠ Hook not installed: ${hookResult.reason}`));
      }
    }

    console.log(chalk.bold('\nNext steps:'));
    console.log('  1. Open context/project-overview.md and fill in the real project details.');
    console.log('  2. Point your AI tool at the right file (all auto-read, no config needed):');
    console.log(chalk.dim('     Claude Code   → CLAUDE.md'));
    console.log(chalk.dim('     Cursor        → .cursor/rules/cognex.mdc'));
    console.log(chalk.dim('     Copilot       → .github/copilot-instructions.md'));
    console.log(chalk.dim('     Codex & others→ AGENTS.md'));
    console.log('  3. Before any complex task, tell the agent to read agent/skills/architecture/SKILL.md first.');
    console.log('  4. Run ' + chalk.cyan('npx cognex verify') + ' any time to audit progress-tracker.md.');
    console.log('  5. Run ' + chalk.cyan('npx cognex commit --type feat -m "message"') + ' to commit — blocked if verify fails.');
    if (!opts.hooks) {
      console.log(chalk.dim('     (or re-run init with --hooks to enforce this automatically on every "git commit")\n'));
    } else {
      console.log('');
    }
  });

program
  .command('verify')
  .description('Audit context/progress-tracker.md — fails if items are marked done without being tested/approved')
  .action(async () => {
    const result = await verify();
    printVerifyResult(result);
    if (result.fatal || !result.ok) process.exit(1);
  });

program
  .command('commit')
  .description('Stage + commit with a conventional-commit message, gated on "cognex verify" passing')
  .requiredOption('-t, --type <type>', 'feat|fix|refactor|docs|test|chore|style|perf|build|ci')
  .option('-s, --scope <scope>', 'optional scope, e.g. "auth"')
  .requiredOption('-m, --message <message>', 'commit message body')
  .option('--no-verify', 'skip the verify gate (not recommended)')
  .action(async (opts) => {
    const result = await commit({
      type: opts.type,
      scope: opts.scope,
      message: opts.message,
      skipVerify: !opts.verify,
    });
    printCommitResult(result);
    if (!result.ok) process.exit(1);
  });

program
  .command('hook')
  .description('Install a git pre-commit hook that runs "cognex verify" automatically')
  .action(async () => {
    const result = await installHook({});
    if (result.ok) {
      console.log(chalk.green(`\n✔ Installed pre-commit hook at ${result.hookPath}\n`));
    } else {
      console.log(chalk.red(`\n✘ ${result.reason}\n`));
      process.exit(1);
    }
  });

program
  .command('list')
  .description('List available stack presets')
  .action(() => {
    console.log(chalk.bold('\nAvailable stack presets:\n'));
    for (const [key, v] of Object.entries(STACKS)) {
      console.log(`  ${chalk.cyan(key.padEnd(16))} ${v.label}`);
    }
    console.log('');
  });

program.parse(process.argv);
