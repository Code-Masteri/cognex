```
   ____ ___   ____ _   _ _______  __
  / ___/ _ \ / ___| \ | | ____\ \/ /
 | |  | | | | |  _|  \| |  _|  \  / 
 | |__| |_| | |_| | |\  | |___ /  \ 
  \____\___/ \____|_| \_|_____/_/\_\
```

<p align="center"><strong>A persistent memory, a spec, and a commit gate for your AI coding agent — before it "finishes" your app for you.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/cognex-cli"><img src="https://img.shields.io/npm/v/cognex-cli.svg" alt="npm version"></a>
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License">
  <img src="https://img.shields.io/badge/node-%3E%3D18-brightgreen" alt="node >=18">
</p>

> **Package name is `cognex-cli`** (plain `cognex` was already taken on npm
> and belongs to a public company). The CLI command itself is just `cognex`.

---

## The problem

The bigger a full-stack project gets, the more an AI coding agent (Claude,
Cursor, Copilot, Codex) starts to drift:

- It forgets constraints you agreed on three sessions ago.
- It "fixes" one thing and quietly breaks something adjacent.
- It tells you a feature is done when it never actually ran it.
- It commits one giant "finished feature" blob instead of small,
  reviewable, honest steps.
- Every new chat starts from a blank slate, so the same bug gets
  re-debugged from scratch a month later.

**cognex-cli** scaffolds a small, opinionated set of Markdown files into
your repo that act as the project's persistent memory, a lifecycle of
"skills" that tell the agent exactly when to plan / verify / log / recover
/ snapshot, and a commit gate that physically refuses to let a commit
through if the agent is lying about test status.

This is not a framework, doesn't run in production, and isn't magic.
It's ~20 Markdown files, one small CLI, and one git hook. That's the
point — the discipline is the product, not the tooling.

---

## Install & run

No install needed — scaffold directly into your project:

```bash
npx cognex-cli init
```

(`npx cognex-cli` resolves the package and runs its one CLI command,
`cognex`, automatically — you'll see it referred to as just `cognex`
everywhere below once it's running.)

You'll be asked for a project name and a stack preset, or skip prompts:

```bash
npx cognex-cli init --name "JobPilot" --stack nextjs-supabase --yes
```

Install the commit-gate git hook at the same time (recommended):

```bash
npx cognex-cli init --name "JobPilot" --stack nextjs-supabase --yes --hooks
```

See available stack presets:

```bash
npx cognex-cli list
```

| Preset | Stack |
|---|---|
| `nextjs-supabase` | Next.js (App Router) + Supabase (Postgres, RLS, Auth) |
| `nextjs-clerk` | Next.js (App Router) + Clerk auth + Postgres |
| `nextjs-convex` | Next.js (App Router) + Convex |
| `custom` | Anything else — fill in `context/architecture.md` yourself |

---

## What gets scaffolded

```
context/
  project-overview.md    ← what the project is / isn't (fill this in first)
  architecture.md         ← stack, data model, directory conventions
  ui-tokens.md            ← color, type, spacing — single source of truth
  ui-rules.md             ← layout/interaction constraints
  ui-registry.md          ← index of reusable components (stops duplicate Buttons)
  progress-tracker.md     ← the checklist "cognex verify" audits
  library-docs.md         ← API contracts + gotchas per external service
  code-standards.md       ← naming, error handling, commit style
  build-plan.md           ← scratch file the architecture skill writes to

design/
  design-photos/          ← drop mockups/screenshots here

agent/skills/
  architecture/SKILL.md   ← runs BEFORE a complex task
  review/SKILL.md         ← runs AFTER implementing something (commits it too)
  remember/SKILL.md       ← runs AFTER solving a tricky bug
  recover/SKILL.md        ← runs WHEN something breaks
  imprint/SKILL.md        ← runs AFTER a major milestone

AGENTS.md                          ← universal — read by Codex, Aider, and others
CLAUDE.md                          ← auto-read by Claude Code
.cursor/rules/cognex.mdc           ← auto-read by Cursor
.github/copilot-instructions.md    ← auto-read by GitHub Copilot
```

Every context file is a **shell**, not a finished doc — see "Filling in the
templates" below for exactly how that works.

---

## Filling in the templates (the actual workflow)

1. **Tell your agent to read and fill in `context/project-overview.md`** —
   literally say: *"Read context/project-overview.md and fill in every
   'TBD' section based on what we're building: [describe your project in
   a paragraph or two]."* This is the only file you write the seed for;
   everything else the agent derives from it.
2. **Proofread it.** Open the file, read every section against what you
   actually meant. Fix anything wrong or vague — this is the one file
   worth being pedantic about, because every other file and every future
   agent session inherits its scope from here.
3. **Move to `architecture.md`, `ui-tokens.md`, `ui-rules.md`** — same
   pattern: ask the agent to fill in based on decisions you've already
   made (your real stack, your real color palette, your real layout
   rules), then proofread.
4. **Leave `ui-registry.md`, `progress-tracker.md`, `library-docs.md`
   mostly empty at first** — these fill themselves in naturally as you
   build, via the `review` and `imprint` skills. Don't pre-write these.
5. **`build-plan.md` is scratch space**, not a permanent doc — it gets
   overwritten by the `architecture` skill before each complex task, and
   its outcome gets folded into `progress-tracker.md` once approved.
6. **`code-standards.md`** — fill this in once, early, with your real
   naming/commit/testing conventions. Agents check it on every review pass.

From here the loop runs itself: `architecture` skill plans → you approve
→ agent builds → `review` skill verifies and commits → `progress-tracker.md`
and `ui-registry.md` update → repeat. `remember` and `recover` fire only
when needed. `imprint` fires after real milestones.

---

## The verify loop (what actually enforces discipline)

`context/progress-tracker.md` uses a strict line format:

```md
- [ ] Google OAuth login — tested: no — approved: no
- [x] Job matching score endpoint — tested: yes — approved: no
```

Run the auditor any time:

```bash
npx cognex-cli verify
```

It fails (non-zero exit code — safe for CI or a pre-commit hook) if:

- an item is checked `[x]` but **not** `tested: yes` — the "agent claimed
  something works without running it" case
- an item is `tested: yes` but not yet `approved: yes` — flagged as a
  warning so you know what's waiting on your sign-off (agents are never
  allowed to write `approved: yes` themselves — that's a human-only field)

```
$ npx cognex-cli verify

cognex verify
────────────────────────────────────────
Items tracked   : 6
Marked done     : 3
Human-approved  : 1

✘ 1 problem(s) — an agent may be lying about progress:
  • "Resume upload" is checked off but not marked "tested: yes".

⚠ 2 item(s) awaiting your review:
  • "Job matching score endpoint" is tested but not yet "approved: yes"

Exit: FAILED (non-zero exit code — safe to use in CI / pre-commit)
```

---

## The commit feature (small, honest, senior-dev-style commits)

Being fully honest about what's possible here: no npm package can force
an AI agent to auto-commit after every file edit — that's IDE/agent
behavior, not something a CLI can reach into. What `cognex commit` *can*
do, and does, is give the agent a disciplined command to call after each
verified change, and physically block the commit if the tracker is lying:

```bash
npx cognex-cli commit --type feat --scope auth -m "add login page"
```

- Builds a real conventional-commit subject: `feat(auth): add login page`
- Runs `cognex verify` first — **refuses to commit** if anything is
  checked `[x]` without `tested: yes` (override with `--no-verify`, not
  recommended)
- Stages everything (`git add -A`) and commits in one step

`--type` accepts: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`,
`style`, `perf`, `build`, `ci`.

Both the `review` and `imprint` skills already instruct the agent to call
this after every verified piece of work — so in practice, once you've told
your agent to follow those skills, you get small scoped commits like:

```
feat(auth): add login page
feat(auth): add JWT middleware
fix(auth): refresh token bug
test(auth): add auth tests
docs(auth): explain refresh flow
```

instead of one giant "finished the app" commit — the exact senior-dev
commit pattern from the README you liked, just enforced by a gate instead
of hoped for.

### Make it automatic on every commit, not just agent-initiated ones

```bash
npx cognex-cli init --hooks       # during first scaffold, or:
npx cognex-cli hook               # any time after
```

This installs `.git/hooks/pre-commit`, which runs `cognex verify` on
**every** `git commit` — manual or agent-driven — and blocks it if the
tracker is inconsistent. This is the closest thing to true "auto-enforced"
discipline: even if the agent forgets to run `cognex commit` and just
does `git commit -m "stuff"` directly, the hook still catches it.

cognex-cli never writes commit *messages* for you with AI — the coding
agent already knows what it changed and is instructed (via AGENTS.md /
CLAUDE.md / the skill files) to write a real one. cognex's job is purely
the gate and the format enforcement.

---

## Using it with Claude Code, Cursor, Copilot, and Codex

No extra config needed — `cognex init` drops the right file in the right
place for each tool:

- **Claude Code** reads `CLAUDE.md` automatically.
- **Cursor** reads `.cursor/rules/cognex.mdc` automatically
  (`alwaysApply: true` is set for you).
- **GitHub Copilot** reads `.github/copilot-instructions.md` automatically.
- **Codex, Aider, and other AGENTS.md-aware tools** read `AGENTS.md`
  automatically — this is the emerging cross-tool standard, so it's
  included as the universal fallback even for tools not listed above.

If you're driving the agent manually, just say:

> "Read AGENTS.md, then follow agent/skills/architecture/SKILL.md before
> writing any code."

---

## Safety notes

- `cognex init` **never overwrites existing files** unless you pass
  `--force`. Existing files are left alone and reported as skipped.
- Nothing in this package talks to the network, phones home, or collects
  telemetry. It reads/writes files in your project directory and shells
  out to your local `git` — nothing else.
- It never touches your application code — only `context/`, `design/`,
  `agent/`, and the tool-config files it scaffolds, plus `.git/hooks/pre-commit`
  if you opt into `--hooks`.
- `approved: yes` is a convention enforced by prompt instructions to the
  agent, not a cryptographic guarantee — treat `cognex verify` and the
  commit gate as a strong lint/CI check that makes drift *visible* and
  *inconvenient to fake*, not an unbreakable security boundary.
- The pre-commit hook only installs if none already exists, or if the
  existing one was installed by cognex — it will never silently overwrite
  a hook you wrote yourself.

---

## CLI reference

```
cognex init [options]
  -n, --name <projectName>   project name
  -s, --stack <stackKey>     nextjs-supabase | nextjs-clerk | nextjs-convex | custom
  -f, --force                overwrite existing files
  -y, --yes                  skip interactive prompts
  --hooks                    also install the pre-commit verify gate

cognex verify                 audit context/progress-tracker.md

cognex commit [options]
  -t, --type <type>          feat|fix|refactor|docs|test|chore|style|perf|build|ci
  -s, --scope <scope>        optional scope, e.g. "auth"
  -m, --message <message>    commit message body
  --no-verify                skip the verify gate (not recommended)

cognex hook                   install the pre-commit verify gate on its own

cognex list                   show available stack presets
```

---

## Publishing / updating this package on npm

### First publish

```bash
cd cognex-cli
npm install
npm login
npm publish --access public
```

`--access public` matters — unscoped packages can otherwise default to
requiring a paid npm org.

### Every time you add a feature

npm uses [semver](https://semver.org/): `MAJOR.MINOR.PATCH`.

- **Patch** (`1.0.0 → 1.0.1`) — bug fix, no new features, nothing breaks
  for existing users.
- **Minor** (`1.0.0 → 1.1.0`) — new feature, backward compatible (e.g.
  you added a new stack preset or a new CLI flag).
- **Major** (`1.0.0 → 2.0.0`) — breaking change (e.g. you renamed
  `context/progress-tracker.md`'s format, or removed a command).

Workflow for a normal feature update:

```bash
# make your changes, commit them normally (dogfood your own tool here)
npx cognex-cli commit --type feat --scope cli -m "add --dry-run flag to init"

# bump the version — this updates package.json, creates a git commit
# AND a git tag automatically:
npm version minor        # or: npm version patch / npm version major

# push both the commit and the tag
git push && git push --tags

# publish the new version to npm
npm publish
```

To go straight to a specific version number (e.g. "1.5.0"):

```bash
npm version 1.5.0
git push && git push --tags
npm publish
```

Anyone running `npx cognex-cli@latest` or a fresh `npx cognex-cli` after
that will get the new version automatically — npx always resolves the
latest published version unless a specific one is pinned.

### Auto-publish on push (optional "autosync")

If you want GitHub to publish automatically whenever you push a version
tag, add `.github/workflows/publish.yml` to *this repo* (not the scaffold
templates — this is about publishing cognex-cli itself):

```yaml
name: Publish to npm
on:
  push:
    tags:
      - 'v*'
jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm publish --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

Then generate an npm access token (npmjs.com → Access Tokens → Generate
New Token → "Automation") and add it as a repo secret named `NPM_TOKEN`
in GitHub → Settings → Secrets and variables → Actions. From then on:

```bash
npm version minor
git push && git push --tags
```

...is all you need — the tag push triggers the workflow, which publishes
for you. No manual `npm publish` step.

---

## Try it end to end

```bash
mkdir demo-app && cd demo-app
git init
npx cognex-cli init --name "Demo App" --stack nextjs-supabase --yes --hooks

# fill the seed file (in a real project, your agent does this):
# open context/project-overview.md and replace the TBDs

# simulate an agent lying about progress:
echo '- [x] Fake feature — tested: no — approved: no' >> context/progress-tracker.md
npx cognex-cli verify              # → fails, catches it

# try to commit anyway:
npx cognex-cli commit --type feat -m "add fake feature"   # → blocked

# fix it honestly:
sed -i 's/Fake feature — tested: no/Fake feature — tested: yes/' context/progress-tracker.md
npx cognex-cli verify              # → warning only, waiting on your approval
npx cognex-cli commit --type feat -m "add fake feature"   # → succeeds
git log --oneline                  # → see the real commit
```

---

## Pulling it into a real project later

Once published, using it in any project — new or existing — is just:

```bash
cd your-project
npx cognex-cli init --hooks
```

It detects your current folder name as the default project name, never
touches existing files without `--force`, and takes under a minute to run.

---

## License

MIT © Allan Alton Kyahaza (Faza)
