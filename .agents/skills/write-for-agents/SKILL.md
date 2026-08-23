---
name: write-for-agents
description: Write effective, lean instructions and standing rules that AI agents follow reliably — for AGENTS.md/CLAUDE.md memory, CONTEXT.md glossaries, and skill prompts — without bloating the always-on or on-demand context.
when_to_use: Author or revise standing memory rules (AGENTS.md/CLAUDE.md), domain glossaries (CONTEXT.md), or agent skill instructions; keep them agent-readable and lean.
---

## When to activate

- You are drafting or revising `AGENTS.md`/`CLAUDE.md` (the always-on memory), a `CONTEXT.md` glossary, or a skill's instructional body.
- You need the result to be reliably followed by an AI agent **and** to stay small enough not to waste context.
- **Authoring, not repair:** this writes docs leanly the first time. If docs are *already* bloated or an agent can't navigate them, use `refactor-for-agents` instead. Neither skill invokes the other.

## Process

### 1. Decide *where* the content lives (don't dump everything in memory)

| File | Holds | Loaded when | Size target |
|------|-------|-------------|-------------|
| `AGENTS.md` / `CLAUDE.md` | Standing rules only (build commands, conventions, "always do X") | Every session | < 200 lines |
| `CONTEXT.md` | Project-specific domain terms only (term → 1–2 sentence definition + `Avoid:`) | When read | lean lookup table |
| Skill `SKILL.md` body | What / when / goal + checkable steps + 1 example + edge cases | When skill triggers | < 500 lines |
| Skill `references/` | Deep detail, tables, long lists | On demand | per-domain files |
| `.claude/rules/*.md` or subdir `AGENTS.md` | Codebase-scoped rules (only matching `paths` read) | When matching files read | scoped |

Multi-step procedures and reference material belong in **skills / `references/`**, not in `AGENTS.md`. Standing rules that only matter for part of the codebase go in **path-scoped rules**, not the always-on memory. Full details and the size guardrails live in `references/writing-rules.md`.

### 2. Write `AGENTS.md` / `CLAUDE.md` as standing-rule prose

- Declarative, third-person, **checkable** bullets: "Use pnpm, not npm", "Run `npm test` before committing", "Supabase types come from `database/types.ts`".
- One rule per line, grouped under markdown headers. No narratives, no multi-step procedures.
- Interop: Claude Code reads `CLAUDE.md`; Command Code reads `AGENTS.md`. Keep one source (this repo uses `AGENTS.md`) and have the other `@path`-import or symlink it. Note: `@path` imports organize authorship but **do not reduce token cost** — use path-scoped rules to actually trim.

### 3. Write `CONTEXT.md` as a scannable lookup table

- One term per entry: **term** — one-or-two-sentence definition (define what it *is*, not what it does). Add `Avoid: rival1, rival2` for competing terms.
- Only **project-specific domain terms** — general programming concepts (error patterns, utilities) don't belong.
- Be opinionated: pick the one best term, list rivals under `Avoid:`. Create lazily — add a term only when it is first *resolved*, not pre-emptively.
- For multi-domain repos, split by **bounded context**: a root `CONTEXT-MAP.md` plus one `CONTEXT.md` per context.

### 4. Write the skill body as an agent navigation path

Order so the agent's top-to-bottom read matches its decision flow:
1. **Trigger / when-to-use** — the first thing seen after the body loads.
2. **Goal** — what success looks like.
3. **Checkable step list** — numbered steps the agent copies and ticks off.
4. **Concrete input/output example** — must appear within the first screen, not at the end.
5. **Common edge cases.**
6. **Pointers** to references/scripts.

Convert narrated "do A→B→C" paragraphs into explicit numbered checklists. For each rule, open with a concrete example before any abstract prose.

### 5. Trim and verify

- Memory < 200 lines; skill body < 500 lines; references one level deep; add a TOC to reference files over 100 lines.
- Validate with tooling if available (`skills-ref validate`, `cmd skills list --debug`).
- Watch real runs: if the agent re-reads the same file repeatedly, that content belongs in the body; if a file is never opened, delete it.

## Worked example

Input: "Write the memory for our Next.js + Supabase app — we always use pnpm, lint with `next lint`, and Supabase types come from `database/types.ts`."

- `AGENTS.md` (standing rules only):
  ```
  # Project
  - Package manager: pnpm (not npm, not yarn).
  - Lint: `pnpm lint` runs `next lint`; fix all errors before committing.
  - Supabase types: import from `database/types.ts`; never hand-write schema types.
  ```
- `CONTEXT.md` (only domain terms): `## Terms` with `User`, `Org`, `Subscription` — terse, no narrative.
- The pnpm/pre-commit flow detail → `references/precommit.md` (not in `AGENTS.md`, which stays under 200 lines).

## See also

- `refactor-for-agents` — companion skill: this *authors* lean docs; `refactor-for-agents` *repairs* docs that grew bloated. Lifecycle stages, not a cycle — neither invokes the other.
- `docs/research/skill-authoring-best-practices.md` — full `SKILL.md` authoring (naming, descriptions, testing, security, skills-vs-workflows).
- `docs/research/how-to-write-skills-for-agents-and-agentic-coding.md` — formats, progressive disclosure, invocation across platforms.
- `docs/research/how-to-write-and-refactor-docs-for-agents.md` — primary-source grounding for the AGENTS.md/CONTEXT.md and writing guidance above.
- `references/writing-rules.md` — size guardrails and the what-goes-where table.
