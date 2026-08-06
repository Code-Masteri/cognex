import fs from 'fs-extra';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATE_DIR = path.join(__dirname, '..', '..', 'templates');

const STACK_PRESETS = {
  'nextjs-supabase': {
    label: 'Next.js + Supabase',
    frontend: 'Next.js (App Router)',
    database: 'Supabase (Postgres + Row Level Security)',
    auth: 'Supabase Auth',
    hosting: 'Vercel',
  },
  'nextjs-clerk': {
    label: 'Next.js + Clerk + Postgres',
    frontend: 'Next.js (App Router)',
    database: 'Postgres (via Prisma or Drizzle)',
    auth: 'Clerk',
    hosting: 'Vercel',
  },
  'nextjs-convex': {
    label: 'Next.js + Convex',
    frontend: 'Next.js (App Router)',
    database: 'Convex',
    auth: 'Convex Auth / Clerk',
    hosting: 'Vercel',
  },
  custom: {
    label: 'Custom / other stack',
    frontend: 'TBD — fill in context/architecture.md',
    database: 'TBD — fill in context/architecture.md',
    auth: 'TBD — fill in context/architecture.md',
    hosting: 'TBD — fill in context/architecture.md',
  },
};

/**
 * Walk every file in the template tree, replace {{TOKENS}}, and write it
 * into the target project. Returns a manifest of what was written/skipped.
 */
async function copyWithTokens(srcDir, destDir, tokens, { force }) {
  const written = [];
  const skipped = [];

  const entries = await fs.readdir(srcDir, { withFileTypes: true });
  await fs.ensureDir(destDir);

  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      const sub = await copyWithTokens(srcPath, destPath, tokens, { force });
      written.push(...sub.written);
      skipped.push(...sub.skipped);
      continue;
    }

    const exists = await fs.pathExists(destPath);
    if (exists && !force) {
      skipped.push(path.relative(process.cwd(), destPath));
      continue;
    }

    const raw = await fs.readFile(srcPath, 'utf8');
    const rendered = raw.replace(/\{\{(\w+)\}\}/g, (_, key) => tokens[key] ?? '');
    await fs.writeFile(destPath, rendered, 'utf8');
    written.push(path.relative(process.cwd(), destPath));
  }

  return { written, skipped };
}

export async function scaffold({
  projectName,
  stackKey = 'custom',
  targetDir = process.cwd(),
  force = false,
} = {}) {
  const stack = STACK_PRESETS[stackKey] ?? STACK_PRESETS.custom;

  const tokens = {
    PROJECT_NAME: projectName || path.basename(targetDir),
    STACK_LABEL: stack.label,
    STACK_FRONTEND: stack.frontend,
    STACK_DATABASE: stack.database,
    STACK_AUTH: stack.auth,
    STACK_HOSTING: stack.hosting,
    DATE: new Date().toISOString().slice(0, 10),
  };

  const { written, skipped } = await copyWithTokens(TEMPLATE_DIR, targetDir, tokens, { force });

  return { written, skipped, tokens, stackKey };
}

export function printScaffoldResult({ written, skipped }) {
  if (written.length) {
    console.log(chalk.green(`\n✔ Created ${written.length} file(s):`));
    for (const f of written) console.log(chalk.dim('  + ') + f);
  }
  if (skipped.length) {
    console.log(chalk.yellow(`\n⚠ Skipped ${skipped.length} existing file(s) (use --force to overwrite):`));
    for (const f of skipped) console.log(chalk.dim('  - ') + f);
  }
}

export const STACKS = STACK_PRESETS;
