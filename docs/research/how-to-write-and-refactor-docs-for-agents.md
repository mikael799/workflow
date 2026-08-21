# Research: Keeping Agent Documentation Lean & Readable

*Primary-source findings (Claim/Source format). This **supplements** the two existing repo research files — `docs/research/skill-authoring-best-practices.md` and `docs/research/how-to-write-skills-for-agents-and-agentic-coding.md` — which already cover `SKILL.md` authoring exhaustively (formats, progressive disclosure, naming, descriptions, body <500 lines, one-level-deep references, TOCs, testing/evaluations, security, skills-vs-workflows). This report fills the **adjacent, not-yet-covered ground**: the always-on memory files (`AGENTS.md`/`CLAUDE.md`) and the glossary (`CONTEXT.md`), plus the *refactoring moves* and *agent-perspective design* that turn bloated docs into lean, navigable ones. DDD (ubiquitous language / bounded context) grounds the glossary.*

## Scope & methodology

- **In scope:** what belongs in `AGENTS.md` vs. skills vs. references; size/relevance limits on always-loaded memory and glossary files; how to split/prune/relocate so they don't balloon; how to refactor agent documentation for readability; the agent's navigation path through docs; and a few "how to write for agents" points the two existing files omit.
- **Sources consulted (primary only):** Anthropic Claude Code docs (`code.claude.com/docs/en/memory`, `/features-overview`); the Anthropic engineering blog "Equipping agents for the real world with Agent Skills"; Command Code docs (`/memory`, `/skills`, `/context`); the Agent Skills open standard (`agentskills.io/specification`); Martin Fowler's bliki (Ubiquitous Language, Bounded Context); Matt Pocock's `domain-modeling` skill and its `CONTEXT-FORMAT.md`; Domain Language (`domainlanguage.com`).
- **Repo convention observed:** the repo keeps `AGENTS.md` as the always-on memory and `CONTEXT.md` as the ubiquitous-language glossary (repo-root `AGENTS.md`, `examples/pokedex/CONTEXT.md`). Per repo taste, `AGENTS.md` is the vendor-neutral name.

---

## 1. HOW TO KEEP AGENTS.md AND CONTEXT.md LEAN / AVOID BLOAT

### 1.1 What belongs in AGENTS.md vs. skills vs. references; size/relevance limits

- **Claim:** `AGENTS.md`/`CLAUDE.md` is the *always-on* memory — only standing instructions Claude should hold in **every** session belong here: build commands, conventions, project layout, "always do X" rules. Multi-step procedures and reference material Claude needs only sometimes belong in skills (on-demand). The repo-root `AGENTS.md` is itself a standing-rules file (pipeline, conventions, layout); per-skill detail lives in each skill's `references/`.
  _Source: Anthropic, "Match features to your goal" + "When to add to CLAUDE.md" (`code.claude.com/docs/en/memory`) and "Features overview" (`code.claude.com/docs/en/features-overview`); Command Code, "Memory" (`commandcode.ai/docs/memory`); repo-root `AGENTS.md` (always-on rules vs. skill references)._

- **Claim:** Size guardrail — **target `AGENTS.md`/`CLAUDE.md` under 200 lines.** Files over 200 lines consume context on every request and reduce adherence; the auto-memory *index* (`MEMORY.md`) is hard-capped at the first 200 lines **or** 25 KB, whichever comes first, and anything past the limit is dropped on the next load. `/context` shows exactly how many tokens the Memory row costs.
  _Source: Anthropic, "Write effective instructions → Size" + "My CLAUDE.md is too large" (`code.claude.com/docs/en/memory`); Command Code, "How memory reaches the model" (`commandcode.ai/docs/memory`)._

- **Claim:** `@path` imports **organize but do not slim** — an imported file is expanded and loaded at launch alongside the file that references it (Anthropic) / recursed into the always-on load (Command Code), so it still costs tokens on every turn. Imports are recursive (Anthropic max 4 hops; Command Code max 5 levels), each expansion is tagged with an `# Imported from <path>` header, references inside code fences/backticks are left literal (so documenting `@something` does not import it), and a non-resolving path is left as text rather than failing the turn.
  _Source: Anthropic, "Import additional files" (`code.claude.com/docs/en/memory`); Command Code, "Importing other files with @path" (`commandcode.ai/docs/memory`)._

- **Claim:** To **actually** reduce cost, *relocate* (not import) scoped content into **path-scoped rules** / `.claude/rules/*.md` (Anthropic) or a **subdirectory `AGENTS.md`** (Command Code) — these load only when files matching their `paths` are read, instead of on every request. This is the only lever that both organizes and trims.
  _Source: Anthropic, "Organize rules with `.claude/rules/`" + "Path-specific rules" (`code.claude.com/docs/en/memory`); Command Code, "Where memory files live → Subdirectory memory" loads on demand (`commandcode.ai/docs/memory`)._

- **Claim:** Interop: Claude Code reads `CLAUDE.md`, not `AGENTS.md`. A repo shared across agents should keep **one source of truth** and have `CLAUDE.md` import `@AGENTS.md` (or symlink it); only then edit the unified file. (The repo itself standardizes on `AGENTS.md` for vendor-neutrality.)
  _Source: Anthropic, "AGENTS.md" (`code.claude.com/docs/en/memory`)._

### 1.2 DDD / ubiquitous-language guidance on glossary/CONTEXT.md files

- **Claim:** A glossary (`CONTEXT.md`) is a **scannable lookup**, not prose: each entry is a term + a one-or-two-sentence definition (define what it **IS**, not what it does) + an `Avoid:` line listing rival terms to forbid. The pokedex `CONTEXT.md` is exactly this — terse term lines under a `## Terms` heading, no narrative.
  _Source: Matt Pocock, `CONTEXT-FORMAT.md` "Structure" (`github.com/mattpocock/skills` → `skills/engineering/domain-modeling/CONTEXT-FORMAT.md`); repo example `examples/pokedex/CONTEXT.md`._

- **Claim:** Bloat guard for glossaries — be opinionated (pick the one best term, list the rest under `Avoid:`), keep each definition to one or two sentences, and include **only project-specific domain terms**: general programming concepts (timeout handling, error-type patterns, utility shapes) don't belong even if the project uses them extensively.
  _Source: Matt Pocock, `CONTEXT-FORMAT.md` "Rules"; Martin Fowler, "Ubiquitous Language" — software copes poorly with ambiguity and inconsistent terms.`_

- **Claim:** A glossary is only coherent **within a boundary** — "you need a different model when the language changes" (Fowler: different groups use subtly different vocabularies for the same concepts). The bloat trap for a multi-domain repo is one monolithic `CONTEXT.md`; the fix is to split by **bounded context**: one root `CONTEXT.md` for single-context repos, or a `CONTEXT-MAP.md` at root plus a per-context `CONTEXT.md` for multi-context repos.
  _Source: Martin Fowler, "Bounded Context" (`martinfowler.com/bliki/BoundedContext.html`); Matt Pocock, `CONTEXT-FORMAT.md` "Single vs multi-context repos."_

- **Claim:** `CONTEXT.md` must be **devoid of implementation details** — do not treat it as a spec, a scratch pad, or a home for implementation decisions; it is a glossary and nothing else. This single-scope rule is the structural guard against scope creep.
  _Source: Matt Pocock, `domain-modeling` `SKILL.md`, "Update CONTEXT.md inline"; `CONTEXT-FORMAT.md` rules._

- **Claim:** Create context files **lazily** — don't write a `CONTEXT.md` until the first term is actually resolved; don't pre-write `AGENTS.md`/rules until there's a standing rule to encode. Speculative context files bloat the always-loaded set and cost tokens every turn for nothing.
  _Source: Matt Pocock, `domain-modeling` `SKILL.md`, "Create files lazily: only when you have something to write"; Anthropic, "When to add to CLAUDE.md."_

### 1.3 Patterns for splitting, pruning, or relocating content

- **Claim (split by lifecycle + relevance):** Keep the *always-loaded* memory to standing rules only; move *conditionally relevant* detail to on-demand skills/references; move *mutually-exclusive or rarely-co-used* content into its own file. Because agents load progressively, mutually-exclusive slices that live in separate files are never both paid for at once — that is what keeps a large bundle from bloating any single task.
  _Source: Anthropic engineering blog, "Equipping agents for the real world" → "Structure for scale"; agentskills spec, "Progressive disclosure"; Command Code, "How memory reaches the model."_

- **Claim (prune by the "derive-from-code" test):** Delete content the agent can read directly from the repo — directory layouts, dependency lists, architecture overviews — and keep only pitfalls, rationale, and conventions that differ from tool defaults. (Anthropic's `/doctor` checkup encodes exactly this trim.) When in doubt, prefer delete over relocate: a fact an agent can re-derive from the repo is dead weight in an always-loaded file.
  _Source: Anthropic, "My CLAUDE.md is too large" → `/doctor` trim check._

- **Claim (relocate, don't duplicate):** When content must be shared across the always-on memory and on-demand docs, reference it once via `@path` (which tags each block with its source path so provenance is visible) rather than copying it into both. Imports organize authorship but, per 1.1, do not reduce token cost — so for cost savings use path-scoped rules/subdir memory; for provenance use a single canonical file imported from `AGENTS.md`.
  _Source: Anthropic, "Import additional files" (`code.claude.com/docs/en/memory`); Command Code, "Importing other files with `@path`" (`commandcode.ai/docs/memory`)._

---

## 2. HOW TO REFACTOR AGENT DOCUMENTATION/SKILLS FOR READABILITY AND UNDERSTANDING

### 2.1 Restructure around the agent's navigation path (think from the agent's perspective)

- **Claim:** Refactor the document so it **leads with the decision the agent makes next**, in this order: (1) **trigger / when-to-use**, (2) **goal**, (3) a **checkable step list** the agent copies and ticks off as it goes, (4) a **concrete input/output example** for each rule, (5) **common edge cases**, (6) **pointers** to references/scripts. Convert narrated "do steps A→B→C" paragraphs into explicit numbered checklists, and let each rule open with a concrete example before any abstract prose. Monitor real runs for unexpected trajectories or overreliance on a single file and reorder so the path matches how the agent actually reads.
  _Source: Anthropic engineering blog, "Think from Claude's perspective" + "Workflows and feedback loops → checklists"; Anthropic best practices, "Workflows and feedback loops" and "Examples pattern."_

- **Claim:** An agent's navigation through docs is sequential, top-to-bottom, and triggered by keyword match on `name`/`description`; therefore the **first 1–2 sections** must answer *when to use this* and *what to do*, and any example must appear **within the first screen**, not at the end. Reorder so the "go" signal precedes the deep detail.
  _Source: Anthropic, "Think from Claude's perspective" (`anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills`)._

### 2.2 Flatten nested reference chains; keep references one level deep and self-contained

- **Claim:** Replace chained references (`SKILL.md → advanced.md → details.md`) with **one-level-deep** pointers only — a referenced file must be *self-contained* (an agent may `head -100` it and still get complete info, not a stub that forks again). Where a chain exists: inline the detail actually needed at that step into the manifest body, and merge or point the rest to a single direct file. For any reference file longer than 100 lines, put a **table of contents** at the top so a partial read still shows the full scope.
  _Source: agentskills spec, "Keep file references one level deep from SKILL.md. Avoid deeply nested reference chains. references/"; Anthropic best practices, "Avoid deeply nested references", "one level deep", "table of contents for long (>100 line) reference files."_

### 2.3 Move-vs-delete heuristic

- **Claim:** When refactoring bloat, apply a binary test per chunk of content: **(move)** if it is correct but only relevant for some invocations → relocate to an on-demand reference / path-scoped rule / subdirectory memory (so it is paid for only when needed); **(delete)** if it is never accessed in real use, stale, contradictory, or **derivable from the codebase/repo** (the `/doctor` prune targets: directory layouts, dependency lists, architecture overviews). Never keep derivable facts in the always-loaded memory.
  _Source: Anthropic engineering blog, "Structure for scale"; Anthropic, "`/doctor` proposes trims… cuts content Claude can derive from the codebase"; agentskills spec, "Keep your main SKILL.md under 500 lines. Move detailed reference material to separate files."_

### 2.4 Split large reference material by domain (not just by length)

- **Claim:** When a reference outgrows one file, split it **by domain** (e.g. `references/finance.md`, `references/legal.md`, `references/oncall.md`) so a task that needs only one domain never loads the others — this is what keeps a reference set from bloating a single task's context even when the *total* material is large. Treat "one focused file per domain" as the unit; a single file may exceed 500 lines as long as only one domain loads per task, but each domain file should stay focused and start with a TOC.
  _Source: agentskills spec, "references/ … Domain-specific files"; Anthropic best practices, "Domain-specific organization."_

---

## 3. HOW TO WRITE FOR AGENTS (SUPPLEMENTARY GAPS ONLY)

*(These concern the always-on memory and glossary, not `SKILL.md` — genuinely absent from the two existing SKILL-focused research files.)*

- **Claim:** Write `AGENTS.md`/`CLAUDE.md` as **standing-rule prose, not narrative**. Use declarative, checkable, third-person bullets under markdown headers, each concrete enough to verify ("Use pnpm, not npm"; "Run `npm test` before committing"; "API handlers live in `src/api/handlers/`"). Do not write multi-step procedures into memory — if it's a procedure or only matters for part of the codebase, it belongs in a skill or a path-scoped rule. Structure with headers + bullets; specificity and consistency matter because these lines load every request and Claude treats them as context, not enforced config.
  _Source: Anthropic, "Write effective instructions → Structure, Specificity" + "When to add to CLAUDE.md" (`code.claude.com/docs/en/memory`); features-overview "CLAUDE.md: 'always do X' rules."_

- **Claim:** Write a glossary (`CONTEXT.md`) as a **scannable lookup table**, not an essay: each entry = bolded term, one-or-two-sentence definition, `Avoid:` rivals — nothing narrative. This lets an agent jump to a term and resolve it in a single partial read, instead of scanning prose for the definition.
  _Source: Matt Pocock, `CONTEXT-FORMAT.md` "Structure"; repo example `examples/pokedex/CONTEXT.md`._

- **Claim:** **Don't write context files speculatively.** A glossary entry is added when a term is first *resolved* (disputed and pinned down), and a standing memory rule is added when Claude repeats the same mistake / a teammate would need the same context — not preemptively. Speculative entries are the single biggest cause of memory/context files ballooning, and they cost tokens every turn they sit unused.
  _Source: Matt Pocock, `domain-modeling` `SKILL.md`, "Create files lazily"; Anthropic, "When to add to CLAUDE.md."_

---

## Sources not available (inaccessible during this research)

Per the primary-sources-only rule, the following were unreachable and are recorded with exact URLs; accessible substitutes are used in their place:

- **Vaughn Vernon, *Implementing Domain-Driven Design* (O'Reilly), ch. 2 & 3 (context maps):** `https://learning.oreilly.com/library/view/domain-driven-design-distilled/9780134444140/ch02.html` — 504 upstream timeout (paywalled). Substituted with **Martin Fowler's "Bounded Context"** bliki page, which is the primary source actually attributing context-map authority to this book.
- **Vaughn Vernon's site:** `https://vaughnvernon.co/` — 504 upstream timeout. Substituted with Fowler's bliki (which cites Vernon) and Matt Pocock's primary `domain-modeling` skill.
- **"Steering Claude Code" (Anthropic blog):** `https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more` — 504 (referenced by `features-overview`). Substituted with the **`features-overview`** page, which contains the same guidance.
- **Domain Language "Ubiquitous Language" / DDD Reference PDF:** `https://domainlanguage.com/domain-driven-design/` (404) and the reference PDF. Used `https://www.domainlanguage.com/ddd/` (DDD Resources — Eric Evans' consultancy) to locate/confirm the DDD Reference as the authoritative source.
- **agentsdojo docs** (`https://docs.agentsdojo.org`): previously noted inaccessible (504); not used.

## Canonical primary-source URLs consulted

- Anthropic — Memory (CLAUDE.md/AGENTS.md, rules, imports, `/doctor`, 200-line cap): `https://code.claude.com/docs/en/memory`
- Anthropic — Features overview (CLAUDE.md vs Skills vs Subagents vs Hooks vs MCP): `https://code.claude.com/docs/en/features-overview`
- Anthropic — Engineering blog, "Equipping agents for the real world with Agent Skills": `https://anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills`
- Anthropic — Skill authoring best practices: `https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices`
- Agent Skills open standard — Specification: `https://agentskills.io/specification`
- Command Code — Memory: `https://commandcode.ai/docs/memory`
- Command Code — Agent Skills: `https://commandcode.ai/docs/skills`
- Command Code — Context & Compaction: `https://commandcode.ai/docs/context`
- Martin Fowler — Ubiquitous Language: `https://martinfowler.com/bliki/UbiquitousLanguage.html`
- Martin Fowler — Bounded Context: `https://martinfowler.com/bliki/BoundedContext.html`
- Domain Language — DDD Resources: `https://www.domainlanguage.com/ddd/`
- Matt Pocock — `domain-modeling` `SKILL.md`: `https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/SKILL.md`
- Matt Pocock — `CONTEXT-FORMAT.md`: `https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/CONTEXT-FORMAT.md`
- Local — repo-root `AGENTS.md`: `/Users/mikael/Code/workflow/AGENTS.md`
- Local — `examples/pokedex/CONTEXT.md`: `/Users/mikael/Code/workflow/examples/pokedex/CONTEXT.md`

*Generated by retrieving and reading the primary sources listed above. Each claim maps to a primary source. Points already covered by `docs/research/skill-authoring-best-practices.md` and `docs/research/how-to-write-skills-for-agents-and-agentic-coding.md` are intentionally not re-cited here.*
