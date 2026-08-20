# Practical Guidance for Writing Effective Agent Skills
*Research summary drawn from primary/authoritative sources only (official docs, engineering blogs, the open-standard spec, source code/repos).*

## Scope and terminology note
**Agent Skills** is an open standard originally developed by Anthropic and published at `agentskills.io`. It is the same format implemented across Claude/claude.ai, Claude Code, **Command Code**, **CrewAI**, and the **Microsoft Agent Framework**. The single canonical source of truth for the *format* is the spec at `https://agentskills.io/specification` (the older `anthropics/skills` repo `spec/` and `template/` paths now redirect to this open standard). Where vendor docs add opinionated authoring guidance, that guidance is cited alongside the spec.

**OpenAI Agents SDK** does not implement "Agent Skills" per se — it models extensions as **tools** (callable functions) rather than filesystem-based instruction packages. Its `tools/` documentation is therefore cited where guidance on *descriptions, naming, and docstrings* (which transfer directly to skill discovery) and its `tracing/` documentation is cited for testing/debugging.

The **agentsdojo** documentation (`docs.agentsdojo.org`) was unreachable during this research (repeated 504 upstream timeout) and is therefore not represented below.

---

## 1. WHAT to write in a skill's instructions/body

The body of `SKILL.md` is procedural knowledge: workflows, best practices, and guidance. Vendors converge on a recommended structure.

### Recommended body sections (consensus)
All four format docs prescribe the same core sections for the body:
- **When to use this skill** — explicit triggers/activation criteria [Command Code best practices].
- **Step-by-step instructions** — ordered, actionable guidance.
- **Examples** — concrete input/output pairs.
- **Common edge cases** — known pitfalls and how to handle them.

*Source: Anthropic "Best practices" → "Content guidelines"; Microsoft Agent Framework skills; Command Code "Body content" recommended sections; CrewAI SKILL.md example.*

### Progressive disclosure is the organizing principle
A skill should read like an onboarding guide / table of contents that points to detail, **not** a monolithic dump. The body should be the overview that Claude consults first, then loads deeper material on demand.

- Keep `SKILL.md` body **under 500 lines**; split longer content into referenced files [Anthropic best practices — "Progressive disclosure patterns"; Microsoft; CrewAI; agentskills spec].
- Move detailed reference material to `references/`, executable helpers to `scripts/`, static resources to `assets/` [agentskills spec; Command Code; Microsoft].
- **Three disclosure patterns** (Anthropic):
  1. *High-level guide with references* — SKILL.md has quick-start + pointers to `FORMS.md`/`REFERENCE.md`/`EXAMPLES.md`.
  2. *Domain-specific organization* — split `reference/` by domain (finance/sales/product/marketing) so only relevant schemas load.
  3. *Conditional details* — basic content inline, advanced content linked (`REDLINING.md`, `OOXML.md`).

### Workflows and feedback loops
- For complex multistep work, provide a **checklist** Claude copies into its response and checks off as it progresses (step-by-step with numbered steps) [Anthropic best practices — "Workflows and feedback loops"].
- Implement **feedback loops** following the *run validator → fix errors → repeat* pattern; "Only proceed when validation passes" guardrails catch errors early [Anthropic best practices — "Workflows and feedback loops"].
- **Create verifiable intermediate outputs** (e.g., an intermediate `changes.json` validated before applying) for batch/destructive/high-stakes operations — the *plan-validate-execute* pattern [Anthropic best practices — "Create verifiable intermediate outputs"].

### Scripts vs. instructions: "solve, don't defer"
- For deterministic operations, prefer **pre-made utility scripts** in `scripts/` that Claude *executes*: they're more reliable, save tokens (only output enters context), ensure consistency, and are faster than generated code [Anthropic best practices — "Provide utility scripts"].
- In scripts, **handle errors explicitly** (create defaults on `FileNotFoundError`, alternatives on `PermissionError`) rather than failing and "letting Claude figure it out" [Anthropic best practices — "Solve, don't defer"].
- **Avoid "voodoo constants"**: document every non-obvious value with a comment explaining *why* (e.g., `# Three retries balances reliability vs speed`), so Claude can tune it [Anthropic best practices — "Solve, don't defer"].
- Make **execution intent explicit** in prose: "Run `analyze_form.py` to extract fields" (execute) vs. "See `analyze_form.py` for the extraction algorithm" (read as reference) [Anthropic best practices; Microsoft runtime guidance].

### Optional frontmatter fields (beyond required name/description)
| Field | Purpose | Source |
|---|---|---|
| `license` | License name or bundled license file | agentskills spec |
| `compatibility` | Env requirements (packages, tools, network), ≤500 chars | agentskills spec; CrewAI |
| `metadata` | Arbitrary string key-value map (author, version) | agentskills spec; CrewAI |
| `allowed-tools` | Pre-approved tools (experimental) | agentskills spec; CrewAI; Microsoft |
| `when_to_use` | *Command Code* extension — extra trigger phrases appended to description in the model-facing catalog | Command Code spec |
| `disable-model-invocation` | *Command Code* — hide from auto-invocation; only explicit `/skill:` runs it | Command Code spec |
| `user-invocable` | *Command Code* — keep model-invocable but hide from `/` menu | Command Code spec |
| `arguments` / `argument-hint` | *Command Code* — positional arg names + menu hint | Command Code spec |
| `model` / `effort` | *Command Code* — pin model/reasoning effort | Command Code spec |

---

## 2. HOW to write effective skill instructions (style, tone, detail)

### Concise is key — treat tokens as a shared public good
- **Default assumption: Claude is already very smart.** Challenge each paragraph: "Does Claude really need this?", "Can I assume Claude knows this?", "Does this paragraph justify its token cost?" [Anthropic best practices — "Concise is key"].
- Only the metadata (name+description) is pre-loaded; once triggered, SKILL.md tokens *compete* with conversation history and other context — so brevity in the body still matters.
- *Bad:* re-explaining that PDFs are a common file format and you'll need a library. *Good:* just the code snippet, trusting Claude knows what a library is.

### Match specificity to task fragility
Choose the degree of freedom that fits the operation (Anthropic "Set appropriate degrees of freedom"):
- **High freedom** (prose instructions) — when multiple approaches are valid and decisions are context-dependent.
- **Medium freedom** (pseudocode/scripts with parameters) — when a preferred pattern exists but some variation is OK.
- **Low freedom** (specific script, few/no parameters) — when operations are fragile, consistency is critical, or a sequence must be followed exactly ("Do not modify the command or add additional flags").

*Analogy used in the docs:* a **narrow bridge with cliffs** = give exact guardrails; an **open field** = give general direction and trust the agent.

### Tone and point of view
- Write the **description in third person**. The description is injected into the system prompt; inconsistent point-of-view causes discovery problems.
  - Good: "Processes Excel files and generates reports". Avoid: "I can help you…" or "You can use this to…" [Anthropic best practices — "Writing effective descriptions"].
- Body prose can be direct/imperative; keep it concrete, not abstract.

### Concrete examples > abstract guidance
- Provide **input/output pairs** in the Examples pattern — they convey desired style/level-of-detail better than prose alone (e.g., commit-message examples showing the exact `type(scope): brief desc` format) [Anthropic best practices — "Examples pattern"].
- For output formats, use the **Template pattern**: for strict requirements (APIs/data formats) mandate an exact structure; for flexible guidance, offer a sensible default and allow best judgment [Anthropic best practices — "Template pattern"].

### Consistency & avoid ambiguity
- **Use one term throughout**; don't mix "API endpoint"/"URL"/"API route"/"path" or "extract"/"pull"/"get"/"retrieve" [Anthropic best practices — "Use consistent terminology"].
- **Don't offer too many options** unless necessary: give a default and an escape hatch ("Use pdfplumber… For scanned PDFs requiring OCR, use pdf2image+pytesseract") instead of listing every library [Anthropic best practices — "Avoid offering too many options"].

### File/path conventions
- **Always use forward slashes**, even on Windows (`scripts/helper.py`, not `scripts\\helper.py`); name files descriptively (`reference/finance.md`, not `doc2.md`) [Anthropic best practices; Command Code; Microsoft reference filters].
- **Keep file references one level deep from SKILL.md**; avoid nested reference chains (Claude may `head -100` a doubly-nested file and get incomplete info) [Anthropic best practices — "Avoid deeply nested references"].
- For long reference files (>100 lines), **include a table of contents** at the top so partial reads still show the full scope [Anthropic best practices].

### Conditional/edge-case guidance
- Use the **Conditional workflow pattern** for decision points ("Creating new content? → follow Creation workflow; Editing existing content? → follow Editing workflow") [Anthropic best practices — "Conditional workflow pattern"].
- Don't put **time-sensitive info** in the body; if needed, isolate it in an "Old patterns" section using `<details><summary>` so it doesn't clutter the main flow [Anthropic best practices — "Avoid time-sensitive information"].

---

## 3. HOW to achieve the desired result (naming, triggering, reliability)

### Triggering is driven by `name` + `description` at discovery time
- At startup, **only the `name` and `description`** from every skill's frontmatter are loaded into the system prompt (≈100 tokens/skill). Claude matches the *request* against these to decide whether to activate the skill by reading SKILL.md [Anthropic overview — "How Skills work"; Microsoft — "Advertise"; agentskills spec].
- The `description` is **critical for selection**: Claude chooses among potentially 100+ skills, so the description must provide enough detail to know *when* to select this skill [Anthropic best practices — "Writing effective descriptions"].

### Naming conventions (consensus)
- `name`: lowercase letters, numbers, hyphens only; max 64 chars; **must match the parent directory name**; must not start/end with a hyphen or contain consecutive hyphens [agentskills spec; Command Code; CrewAI; Microsoft].
- **Gerund form is recommended** (`processing-pdfs`, `analyzing-spreadsheets`, `managing-databases`, `testing-code`, `writing-documentation`) because it clearly describes the activity/capability. Noun phrases (`pdf-processing`) and action-oriented (`process-pdfs`) are acceptable alternatives [Anthropic best practices — "Naming conventions"].
- Avoid vague/generic/over-broad names: `helper`, `utils`, `tools`, `documents`, `data`, `files`. Avoid reserved/contested words that collide with built-ins or custom commands [Anthropic best practices; Command Code — "Pick a name that does not collide"; Microsoft].

### Description keywording (the actual trigger mechanism)
- Include **both what the skill does and when to use it** [Anthropic overview; agentskills spec; Command Code; Microsoft].
- **Be specific and include key terms** — concrete triggers/contexts (e.g., ".xlsx files, spreadsheets, tabular data").
  - Good: "Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction."
  - Avoid: "Helps with documents"; "Processes data"; "Does stuff with files" — too vague to discriminate [Anthropic best practices].
- **Third person** (see §2) to avoid discovery/POV conflicts [Anthropic best practices].
- *Command Code extension:* an explicit `when_to_use` field appends trigger phrases directly to the model-facing catalog, so auto-invocation matches on it too [Command Code spec].

### Reliability tricks
- **Test with all models you plan to use.** What passes on Opus may fail on Haiku (Haiku needs more explicit guidance; Opus shouldn't be over-explained) [Anthropic best practices — "Test with all models you plan to use"].
- **Match specificity to fragility** (see §2) — narrow, precise instructions for error-prone operations.
- **Avoid over-broad descriptions** that fire for the wrong task; specificity beats generality in discovery.
- **Make execution intent clear** (run vs. read — see §1) so Claude doesn't mis-invoke scripts.
- Keep references **one level deep** and body **< 500 lines** so the skill loads efficiently and completely [Anthropic best practices; Microsoft; agentskills spec].

### Progressive disclosure (how loading actually happens)
1. **Advertise** ≈100 tokens/skill — name+description in system prompt.
2. **Load** <5000 tokens (recommended) — full SKILL.md body read via bash/tool when triggered.
3. **Read resources** — supplementary files (`references/`, `assets/`) only when required.
4. **Run scripts** — bundled scripts executed; only their *output* enters context (code itself does not) [Anthropic best practices — "Runtime environment"; Microsoft; agentskills spec progressive disclosure].

Because files don't consume context until accessed, bundles can be large; the discipline is to *organize for selective loading* (domain folders, one-level references) rather than to shrink content [Anthropic best practices; Microsoft].

### Security & trust
- Treat skills like installed software: **audit SKILL.md, scripts, images, and resources** before use; watch for unexpected network calls, file access, or operations not matching the stated purpose [Anthropic overview — "Security considerations"; Microsoft — "Security best practices"].
- Only load skills from trusted authors; beware typosquatting [CrewAI note; Microsoft security].

### Skills vs. Workflows (decision guidance)
- Use a **skill** when you want the AI to figure out *how* to accomplish a task (open-ended, adaptive). Use a **workflow** when you must guarantee *what* steps run and in what order (deterministic, multi-agent coordination, checkpointing/resumption, side-effect-heavy operations) [Microsoft — "When to use skills vs. workflows"].

---

## 4. HOW to test and iterate on skills

### Evaluation-driven development (build evaluations *first*)
Anthropic prescribes a concrete 5-step cycle, explicitly **before** writing extensive documentation:
1. **Identify gaps** — run Claude on representative tasks *without* the skill; document specific failures or missing context.
2. **Create evaluations** — build ~three scenarios that test these gaps.
3. **Establish baseline** — measure performance without the skill.
4. **Write minimal instructions** — create just enough content to address the gaps and pass the evaluations.
5. **Iterate** — execute evaluations, compare against baseline, refine [Anthropic best practices — "Build evaluations first"].

A sample evaluation is a lightweight JSON rubric (skill + query + files + `expected_behavior` list). Anthropic notes there's no built-in runner — users build their own; *evaluations are the source of truth for measuring effectiveness* [Anthropic best practices — "Evaluation and iteration"].

### Iterate with the agent itself (Claude A / Claude B pattern)
1. **Complete a task without a Skill** with "Claude A"; notice what context you repeatedly provide.
2. **Identify the reusable pattern** (context, preferences, rules).
3. **Ask Claude A to create the Skill** — it natively emits properly-structured `SKILL.md` with frontmatter + body; you don't need a special system prompt or a "writing skills" skill.
4. **Review for conciseness** — strip explanations Claude already knows.
5. **Improve information architecture** — move heavy content into separate reference files.
6. **Test on similar tasks** with "Claude B" (fresh instance with the skill loaded); observe whether it finds info, applies rules, handles the task.
7. **Iterate based on observation** — bring Claude B's failures back to Claude A [Anthropic best practices — "Develop Skills iteratively with Claude"; Command Code "skill-builder" mirrors this].

### Observe real navigation
Watch how Claude actually uses the skill and iterate on behavior rather than assumptions:
- **Unexpected exploration paths** — structure may be unintuitive.
- **Missed connections** — links to important files may need to be more explicit/prominent.
- **Overreliance** — if Claude repeatedly reads the same file, that content may belong in SKILL.md.
- **Ignored content** — a bundled file never accessed may be unnecessary or poorly signaled.
Give special attention to `name` and `description` [Anthropic best practices; Anthropic engineering blog — "Think from Claude's perspective"].

### Team feedback loop
Share skills with teammates; ask: does it activate when expected? Are instructions clear? What's missing? Incorporate findings [Anthropic best practices — "Gathering team feedback"].

### Checklist for effective skills (the vendors' own pre-share checklist)
Before publishing, verify (Anthropic best practices + Microsoft):
- **Description** is specific, third-person, includes what + when + key terms.
- **SKILL.md body** is under 500 lines; longer detail is in separate files.
- **No time-sensitive info** in the main body (or quarantined in an "old patterns" section).
- **Consistent terminology** throughout; examples are concrete, not abstract.
- **File references** are one level deep; progressive disclosure used appropriately.
- **Workflows** have clear, ordered steps + checklists.
- **Scripts** solve problems (explicit error handling), have no "voodoo constants", list/verify dependencies, use forward-slash paths, and include validation/verification + feedback loops.
- **Testing**: ≥3 evaluations created; tested with Haiku/Sonnet/Opus; tested with real usage scenarios; team feedback incorporated.

### Debugging/observability tooling
- **OpenAI Agents SDK** ships built-in **tracing** (enabled by default) that records LLM generations, tool/skill calls, handoffs, guardrails, and custom events; viewable in the OpenAI Traces dashboard and exportable to third-party observers (LangSmith, Langfuse, Braintrust, Datadog, etc.). Use `trace()`/`task_span()`/`custom_span()` and `flush_traces()` (for long-running workers) to wrap skill-aided runs; gate sensitive data via `RunConfig(trace_include_sensitive_data=False)` [OpenAI Agents SDK — "Tracing"]. This is the closest equivalent to a "did the skill activate and what happened" observability primitive in the OpenAI ecosystem.
- **Command Code** exposes `cmd skills list --debug` which reports every skill that **failed to load** with the path and a categorized one-line reason (e.g., invalid frontmatter) — a direct validation/debug aid [Command Code — "cmd skills list"].
- **agentskills spec** provides an official reference validator, `skills-ref`: run `skills-ref validate ./my-skill` to check frontmatter validity and naming-convention compliance [agentskills spec — "Validation"].
- **Microsoft** notes file-based skills are discovered up to 2 levels deep; resource/script discovery can be customized with filters — useful to confirm exactly which files a skill exposes [Microsoft — "Customizing resource and script discovery"].

---

## Concrete do's and don'ts (authoritative)

### Do
- ✅ Write the `description` in **third person**, stating **what + when + key terms** [Anthropic best practices; agentskills spec; Command Code].
- ✅ Use **gerund-form names** (`processing-pdfs`) matching the directory, ≤64 chars, lowercase+hyphens [Anthropic best practices; agentskills spec; Command Code].
- ✅ Keep `SKILL.md` **under 500 lines**; put detail in `references/`, helpers in `scripts/`, assets in `assets/` [Anthropic best practices; Microsoft; agentskills spec].
- ✅ **Test with Haiku, Sonnet, and Opus**; write instructions that work across models [Anthropic best practices].
- ✅ **Build ≥3 evaluations first**, establish a baseline, then write *minimal* instructions that close the gap [Anthropic best practices].
- ✅ Use **checklists** for multistep workflows and **feedback loops** (validate → fix → repeat); use verifiable intermediate outputs for destructive/high-stakes ops [Anthropic best practices].
- ✅ **Bundle and execute utility scripts** for deterministic operations; handle errors in code, document config values (no magic numbers) [Anthropic best practices — "Solving, don't defer"].
- ✅ Make **execution intent explicit**: "Run `x.py`" vs. "See `x.py` for the algorithm" [Anthropic best practices; Microsoft].
- ✅ Use **forward slashes** in all paths; name files descriptively [Anthropic best practices; Command Code].
- ✅ Validate with `skills-ref validate` and `cmd skills list --debug` [agentskills spec; Command Code].
- ✅ Keep references **one level deep** from SKILL.md; add a **table of contents** to long (>100 line) reference files [Anthropic best practices].

### Don't
- ❌ Write **vague descriptions** (`"Helps with documents"`, `"Processes data"`) — they fail discovery among 100+ skills [Anthropic best practices; Command Code].
- ❌ Use **second/first person** in the description ("I can help you…", "You can use this to…") [Anthropic best practices].
- ❌ Include **time-sensitive info** in the live body; isolate legacy behavior in an "Old patterns" section [Anthropic best practices].
- ❌ **Defer to Claude** for fragile/error-prone operations — handle errors in code instead [Anthropic best practices — "Solve, don't defer"].
- ❌ Ship **magic numbers**/undocumented config ("TIMEOUT = 47 # Why 47?") [Anthropic best practices].
- ❌ Offer **too many equivalent options** without a default — pick one and add an escape hatch [Anthropic best practices].
- ❌ Create **deeply nested reference chains** (SKILL.md → advanced.md → details.md) — Claude may partial-read the leaf [Anthropic best practices].
- ❌ Use **Windows-style backslash paths** or generic file names (`doc2.md`) [Anthropic best practices; Command Code].
- ❌ Let names **collide** with built-ins/custom commands or go vague (`utils`, `tools`, `helper`); don't ignore reserved words (`anthropic`, `claude`) [Anthropic best practices; Command Code].
- ❌ Assume packages are installed — **state dependencies explicitly** and verify availability in the runtime [Anthropic best practices — "Avoid assuming tools are installed"].
- ❌ Treat a **skill like a workflow** when you actually need guaranteed ordering, checkpointing, or side-effect safety — prefer workflows then [Microsoft — "When to use skills vs. workflows"].
- ❌ Confuse **skills with tools/knowledge**: skills = instructions ("how to think"); tools/knowledge sources = actions/data. They compose but are distinct [CrewAI — "Skills vs. Knowledge"].

---

## Canonical URLs (primary sources consulted)

- Anthropic — Skill authoring best practices: `https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices`
- Anthropic — Agent Skills overview: `https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview`
- Anthropic — Agent Skills quickstart: `https://platform.claude.com/docs/en/agents-and-tools/agent-skills/quickstart`
- Anthropic — Engineering blog, "Equipping agents for the real world with Agent Skills": `https://anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills`
- Agent Skills open standard — Specification: `https://agentskills.io/specification`
- Agent Skills open standard — Home/overview: `https://agentskills.io/`
- Agent Skills open standard — GitHub repo: `https://github.com/agentskills/agentskills`
- Anthropic skills example repo: `https://github.com/anthropics/skills` (e.g., `skills/academy-guide/SKILL.md`, `skills/algorithmic-art/SKILL.md`)
- Command Code — Agent Skills docs: `https://commandcode.ai/docs/skills`
- CrewAI — Skills concepts: `https://docs.crewai.com/en/concepts/skills`
- Microsoft Agent Framework — Skills: `https://learn.microsoft.com/en-us/agent-framework/agents/skills`
- OpenAI Agents SDK — Tools (tool/skill authoring, descriptions, naming, docstrings): `https://openai.github.io/openai-agents-python/tools/`
- OpenAI Agents SDK — Tracing (debugging/evaluation/observability): `https://openai.github.io/openai-agents-python/tracing/`

### Sources not available
- OpenAI Agents SDK — Evaluations page: returned 404 (no dedicated eval page at that path; tracing used as the debugging/observability primitive).
- agentsdojo documentation: `https://docs.agentsdojo.org/` repeatedly timed out (504) and was not retrievable in this session; intentionally excluded from findings.

---
*Generated by researching the primary sources listed above. "Do's and don'ts" and section findings map back to those URLs via the inline citations.*
