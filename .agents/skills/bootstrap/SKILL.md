---
name: bootstrap
description: "One-time, prompt-driven configuration for a repo so the other engineering skills know where work is tracked and how domain docs are laid out. Run once per repo before /discovery, /to-spec, /bdd, /implement, etc."
when_to_use: Configure issue-tracker backend and domain-doc layout for a repo before using the pipeline skills.
disable-model-invocation: true
---

# Bootstrap

A one-time, **prompt-driven** setup that pins down where this repo's work lives so every downstream skill (`/discovery`, `/to-spec`, `/bdd`, `/implement`, `/code-review`, ...) consults the same source of truth instead of hardcoding a single backend. It is intentionally run **before** first use of the other skills, and re-run only to switch backends or restart from scratch.

## When to activate

- Before first use of `/discovery`, `/to-spec`, `/bdd`, or `/implement` in a repo.
- Switching the issue-tracker backend (e.g. GitHub → local markdown) or restarting setup from scratch.

## What it decides

1. **Issue tracker** — where issues/tickets live: `github`, `local-markdown` (tickets tracked inline in the Markdown discovery map), or `other` (freeform description).
2. **Domain docs layout** — `single-context` (root `CONTEXT.md` + `docs/adr/`, the default) or `multi-context` (multiple `CONTEXT-<context>.md` files at the repo root; see `../domain-modeling/SKILL.md`).

These are recorded in two files the skills read:

- `docs/agents/issue-tracker.md` — backend + label vocabulary + conventions (YAML frontmatter + prose).
- `docs/agents/domain.md` — domain-doc layout + consumer rules.

Both are written from the seed templates in `references/`.

## Process

### 1. Explore

Look at the current working directory (the repo being set up) and don't assume:

- `git remote -v`: is the repo on GitHub? No remote?
- `AGENTS.md` and/or `CLAUDE.md` at the cwd: does an `## Agent skills` block already exist?
- `CONTEXT.md` (or `CONTEXT-*.md`) / `docs/adr/` at the cwd.
- An existing `docs/agents/` (a prior setup run).
- Monorepo signals at the cwd: `pnpm-workspace.yaml`, a `workspaces` field in `package.json`, or a populated `packages/*`. Their absence ⇒ single-context.

Note: the skills operate on the **current working directory**. `git remote -v` resolves to the enclosing repo, so running from a subdirectory still detects the right host; `docs/agents/` and `AGENTS.md`/`CLAUDE.md` are looked up relative to the cwd.

### 2. Present findings and ask

Summarise what's present and missing, then ask one question per section. Lead each with the recommended answer.

**Section A — Issue tracker.**

> Explainer: the backend tells `/discovery` whether to raise tickets as `gh issue create` calls or keep them inline in the Markdown map. Pick the place you actually track work for this repo.

Recommend **GitHub** if `git remote` is GitHub; otherwise offer:

- **GitHub** — `gh` CLI, issues on this repo. The discovery map is a GitHub issue labeled `discovery-map`; frontier tickets are its child issues labeled `discovery`. The `ready-for-agent` label marks a feature's spec-ready issue. (After choosing GitHub, run `/ci-cd` to scaffold GitHub Actions workflows, Dependabot, and the `/code-review` PR template.)
- **Local markdown** — tickets tracked inline in the Markdown discovery map at `docs/specs/<feature>-discovery.md`; no external issues. Good for solo projects or repos that want to keep all work in-repo.
- **Other** — describe in one paragraph; written as freeform prose.

**Section B — Domain docs layout.**

Default **single-context**: one `CONTEXT.md` + `docs/adr/` at the cwd root. Offer **multi-context** only when monorepo signals were found; in that case the layout uses multiple `CONTEXT-<context>.md` files at the root.

### 3. Confirm and edit

Show the user a draft of:

- the `## Agent skills` block to add to whichever of `CLAUDE.md` / `AGENTS.md` exists at the cwd (or which to create if neither exists),
- the `## Coding standards` section to add to `AGENTS.md` (from `references/coding-standards.md`),
- the contents of `docs/agents/issue-tracker.md` (from the chosen seed template),
- the contents of `docs/agents/domain.md` (from the seed template).

Let them edit before writing.

### 4. Write

**Pick the file to edit at the cwd:**

- If `CLAUDE.md` exists, edit it.
- Else if `AGENTS.md` exists, edit it.
- If neither exists, ask the user which to create; don't pick for them.

   Never create `AGENTS.md` when `CLAUDE.md` already exists (or vice versa). If an `## Agent skills` block already exists, update it in place rather than appending a duplicate. Likewise, add or update the `## Coding standards` section in place (from `references/coding-standards.md`), preserving all other `AGENTS.md` content.

Then write the two config docs from the seed templates in `references/`:

- `references/issue-tracker-github.md`
- `references/issue-tracker-local.md`
- `references/issue-tracker-other.md`
- `references/domain.md`
- `references/coding-standards.md` (inserted as the `## Coding standards` section in `AGENTS.md`)

### 5. Done

   Tell the user setup is complete and which skills will now read these files. Mention they can edit `docs/agents/*.md` or the `## Coding standards` section in `AGENTS.md` directly later; re-running `/bootstrap` is only necessary to switch backends or restart.

## Worked example

Setting up a repo whose `git remote` points to `github.com/you/todo-list-app`:

- **Explore:** `git remote -v` → GitHub. No `AGENTS.md`/`CLAUDE.md` at the cwd. No `CONTEXT.md`. Single-context (no workspace signals). No existing `## Agent skills` block.
- **Ask (A):** recommend GitHub (remote is GitHub). User accepts.
- **Ask (B):** recommend single-context (no monorepo signals). User accepts.
- **Write:** create `AGENTS.md` with the `## Agent skills` block; write `docs/agents/issue-tracker.md` (github seed) and `docs/agents/domain.md` (single-context seed).
- **Done:** `/discovery` etc. now consult `docs/agents/issue-tracker.md` when deciding where to publish tickets. The file's YAML frontmatter (`backend`, `labels`, `domain_docs_layout`) and how each skill consumes it are documented in the seed templates under `references/`.
