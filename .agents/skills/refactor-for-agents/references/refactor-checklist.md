# Refactor-for-agents: annotated rubric

Apply this with (or right after) a real agent run on the file being refactored.
Primary sources: Anthropic "Think from Claude's perspective" + "Structure for scale" engineering blog; Anthropic Memory docs (`/doctor` trim); Anthropic best practices (progressive disclosure, one-level-deep references, TOCs); agentskills spec; Command Code Memory/Context docs; Matt Pocock `CONTEXT-FORMAT.md`. Full citations in `docs/research/how-to-write-and-refactor-docs-for-agents.md`.

## Before: gather evidence

- [ ] Replay/simulate an agent run. Record what was read, in order, and where it stalled.
- [ ] Flag content **never opened** → candidate for **delete**.
- [ ] Flag content **re-read in multiple turns** → candidate for **move-into-body**.
- [ ] Flag every **stub that forks** (`SKILL.md → foo.md → bar.md`) → candidate for **flatten**.

## Move-vs-delete test (per chunk)

For each chunk, one answer — then act:

- **Delete** if any apply:
  - never accessed in real runs;
  - stale or contradicted by the code;
  - **derivable from the repo** (directory layout, dependency list, architecture overview, generated schema, build output).
  - *(Rule of thumb: if you could `git ls-files` or `cat package.json` and get it, it doesn't belong in always-on memory.)*
- **Move** if any apply:
  - correct but only relevant for *some* invocations → `references/<domain>.md`;
  - only relevant when certain files are touched → path-scoped rule (`.claude/rules/*.md` with `paths:`) or a subdirectory `AGENTS.md`;
  - referenced from both memory and on-demand docs → keep **one** canonical copy, link via `@path` (do not copy).

## Flatten the reference structure

- [ ] Every reference is exactly **one level** from `SKILL.md` (`references/`). No `foo.md → bar.md`.
- [ ] Each referenced file is **self-contained** — `head -100` yields complete info, not a stub.
- [ ] Reference files > 100 lines have a **table of contents** at the top.
- [ ] References are split **by domain** (e.g. `finance.md`, `legal.md`, `oncall.md`), not just by length — so one task never loads another domain.

## Re-balance (progressive disclosure)

- [ ] Body holds the *always-needed* slice only: trigger + goal + checkable steps + example + edge cases (< 500 lines).
- [ ] Procedure that was inlined in `AGENTS.md` → 1 standing rule in memory + full procedure in a skill or path-scoped rule.
- [ ] Glossary (`CONTEXT.md`) is a scannable table: term → 1–2 sentence definition + `Avoid:` rivals; nothing narrative; only project-specific terms.

## Verify

- [ ] Memory < 200 lines; skill body < 500 lines.
- [ ] The agent no longer re-reads the same chunk and no longer hits a nested chain.
- [ ] Anything deleted/moved is genuinely not re-derived as a gap in the next run.
- [ ] Run `skills-ref validate <skill>` / `cmd skills list --debug` if available; confirm no broken `@path` imports.
