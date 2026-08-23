---
name: refactor-for-agents
description: Refactor bloated agent documentation and skills into lean, readable, progressive-disclosure form an agent can navigate top-to-bottom — by relocating or deleting content, flattening reference chains, and reordering for the agent's decision path.
when_to_use: A skill, AGENTS.md/CLAUDE.md memory, CONTEXT.md glossary, or reference file has grown too large or confusing for an agent to follow; slim it down without losing needed detail.
---

## When to activate

- An agent struggles to find or follow a rule/instruction that should already be documented.
- A memory file or skill body has grown past its size guardrail (`AGENTS.md`/`CLAUDE.md` > 200 lines, `SKILL.md` > 500 lines), or a reference chain is deeper than one level.
- You want to reorganise content around the agent's *actual* read path rather than the author's narrative order.
- **Not a loop:** this is the *repair* pass — use `write-for-agents` to author leanly the first time. The two skills are lifecycle stages, not a cycle; neither invokes the other.

## Process

### 1. Map the agent's actual navigation path

- Watch a real run (or simulate it): what does the agent read, in what order, and where does it get stuck?
- Tag each chunk: (a) **never opened**, (b) **re-read repeatedly**, (c) a **stub that forks** into another file (nested reference chains).
- Reorder so the *first* thing the agent sees answers *when to use this* and *what to do now*; an example must be visible within the first screen, never stranded at the end.

### 2. Apply the move-vs-delete test to every chunk

- **Delete** if: never accessed in real use, stale, contradictory, or **derivable from the codebase** (directory layouts, dependency lists, architecture overviews, generated schemas). Never keep derivable facts in always-on memory. *(Anthropic's `/doctor` checkup encodes exactly this trim.)*
- **Move** if: correct but only relevant for some invocations → relocate to an on-demand `references/` file, a path-scoped rule (`.claude/rules/*.md` with `paths:`), or a subdirectory `AGENTS.md` (loads only on matching files). Do **not** copy into both memory and references — reference it once via `@path`.

### 3. Flatten the reference structure

- References must be **one level deep** from `SKILL.md`: `SKILL.md → references/foo.md`, never `SKILL.md → foo.md → bar.md`.
- Each referenced file must be **self-contained** — an agent `head -100`-ing it gets complete information, not a stub that forks again.
- For reference files over 100 lines: add a **table of contents** at the top so a partial read still shows the full scope.
- Split references **by domain** (`finance.md`, `legal.md`, `oncall.md`) so a task needing one domain never loads the others — this is what keeps total material large without bloating a single task's context.

### 4. Re-balance by relevance (progressive disclosure)

- **Body** = trigger + goal + checkable steps + one example + edge cases (the *always-needed* slice, < 500 lines).
- **References / scripts** = the *optionally-needed* detail, loaded on demand.
- **Memory** (`AGENTS.md`/`CLAUDE.md`) = standing rules only (< 200 lines). If a multi-step procedure appears in memory, slice it: one standing rule in memory + the full procedure in a skill or path-scoped rule.

### 5. Verify the refactor

- Memory < 200 lines; skill body < 500 lines; references one level deep; long references have a TOC.
- Every moved/deleted chunk maps to a real agent action — the agent does not re-derive it from now-missing context.
- Validate with tooling if available (`skills-ref validate`, `cmd skills list --debug`).

## Worked example

Input: "This `SKILL.md` is 900 lines and `references/` has a 3-deep chain (`advanced.md → details.md → specifics.md`). The agent keeps re-reading the same 200 lines of examples."

- **Map:** examples never opened → **delete**; 80 lines of examples re-read → **move into the body** near the steps; `advanced → details → specifics` chain → **flatten**: inline the detail a step needs, merge the rest into one `references/advanced.md` with a TOC.
- **Result:** `SKILL.md` ~320 lines (trigger, goal, steps, in-body example, edge cases, pointers); `references/advanced.md` self-contained with a TOC (~450 lines); no chain deeper than one level.

## Checklist

- [ ] Body < 500 lines; references one level deep; >100-line references have a TOC.
- [ ] First screen answers "when to use" + "what to do" + an example.
- [ ] Every chunk classified: **delete** (never accessed / derivable from repo) or **move** (on-demand / scoped).
- [ ] No content copied into both memory and references (single canonical source).
- [ ] References split by domain, not just by length.
- [ ] Stakes re-checked — nothing derivable lives in always-on context.

The annotated rubric to apply during (or right after) an agent run lives in `references/refactor-checklist.md`.

## See also

- `docs/research/how-to-write-and-refactor-docs-for-agents.md` — primary-source grounding for every rule above.
- `docs/research/skill-authoring-best-practices.md` — complementary SKILL.md authoring (testing, security, skills-vs-workflows).
- `write-for-agents` — the companion skill for writing docs right the first time.
