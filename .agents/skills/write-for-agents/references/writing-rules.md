# Writing rules: where content lives and size guardrails

Primary sources: Anthropic Memory docs (`code.claude.com/docs/en/memory`), Anthropic Features overview (`code.claude.com/docs/en/features-overview`), Anthropic best practices (`platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices`), agentskills spec (`agentskills.io/specification`), Command Code Memory/Skills/Context docs, and Matt Pocock `CONTEXT-FORMAT.md` (`github.com/mattpocock/skills`). Full citations in `docs/research/how-to-write-and-refactor-docs-for-agents.md`.

## Size guardrails

- `AGENTS.md` / `CLAUDE.md`: target **under 200 lines**. The auto-memory index (`MEMORY.md`) is hard-capped at the first 200 lines **or** 25 KB (whichever comes first); everything past the limit is dropped on the next load. `/context` shows the token cost of the Memory row.
- Skill `SKILL.md` body: keep **under 500 lines**. Move detailed reference material to `references/`.
- Reference files: one level deep from `SKILL.md`; add a **table of contents** at the top of any file over 100 lines so a partial `head -100` read still shows the full scope.

## What belongs where

- **Always-on memory (`AGENTS.md`/`CLAUDE.md`)** = standing rules the agent should hold *every* session: build/test commands, formatting conventions, "always do X" rules. **Not** procedures, not reference detail, not codebase topology the agent can read from the repo.
- **`CONTEXT.md`** = a scannable glossary of **project-specific domain terms only**. One term → one-or-two sentence definition (what it *is*) + `Avoid:` rivals. General programming concepts (error patterns, utility shapes) do *not* belong even if used extensively. Create lazily: add a term only when first *resolved*.
- **Skill body** = trigger + goal + checkable steps + one example + edge cases + pointers. The *always-needed* slice.
- **Skill `references/`** = deep detail, tables, long lists, domain-specific data. Loaded on demand — never in the always-on context.
- **Path-scoped rules** (`.claude/rules/*.md` with `paths:`; or a subdirectory `AGENTS.md`) = rules that only matter for part of the codebase. Loaded only when matching files are read; this is the lever that both organizes *and* trims.

## Progressive disclosure (the cost model)

- Memory (`@path`) imports **expand and load at launch** — they organize but do **not** reduce cost. Recursive: Anthropic max 4 hops, Command Code max 5 levels. Each block is tagged `# Imported from <path>`.
- Path-scoped rules and subdirectory memory load **only on demand** — these actually reduce per-turn cost.
- A referenced file costs tokens **only when read**; `scripts/` output costs tokens only when the script runs. So a large bundle is fine as long as each slice loads independently.

## Writing style for agents

- Declarative, third-person, **checkable** bullets. "Use pnpm, not npm" — not "We use pnpm."
- Concrete examples > abstract guidance (input/output pairs signal tone, format, level of detail).
- Consistent terminology; pick one term, list rivals under `Avoid:`.
- Forward slashes in paths; descriptive file names (`reference/finance.md`, not `doc2.md`).
- Don't offer too many equivalent options without a default — pick one and add an escape hatch.

## Glossary structure

- Header: `## Terms` (or per-context if multi-domain).
- Each entry: `**Term**` — one-or-two sentence definition. `Avoid: rival1, rival2`.
- Nothing narrative. No implementation details, no specs, no scratch notes.
- Multi-domain: `CONTEXT-MAP.md` at root + `CONTEXT.md` per bounded context.
