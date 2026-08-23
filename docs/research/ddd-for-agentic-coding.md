# DDD for Agentic Coding
*Research summary drawn from primary sources only (Martin Fowler's bliki, the Encyclopedia of Agentic Coding Patterns, primary-source articles).*

## Scope & sources

This report answers: how do the core DDD practices — Ubiquitous Language, Bounded Context, Aggregate Invariants, Anti-Corruption Layers — translate to agentic coding workflows, and how does a `domain-modeling` skill operationalize them.

Primary sources consulted: Martin Fowler's bliki on Ubiquitous Language, Domain Driven Design, and Bounded Context; the Encyclopedia of Agentic Coding Patterns entry on Ubiquitous Language; "Domain-Driven Design for AI Coding Agents" (learninternetgrow.com). _Note: the Encyclopedia of Agentic Coding Patterns (aipatternbook.com) and learninternetgrow.com are curated reference sites providing the agentic-coding framing; the core DDD concepts above are grounded in Martin Fowler's primary sources._

---

## 1. UBIQUITOUS LANGUAGE

- **Claim:** Ubiquitous Language is a single, shared vocabulary drawn from the business domain that every participant uses consistently in conversation, documentation, and code. The same term means one thing everywhere.
  _Source: https://martinfowler.com/bliki/UbiquitousLanguage.html ("a common, rigorous language between developers and users... based on the Domain Model")_
- **Claim:** The language evolves as understanding grows; domain experts object to awkward terms, developers watch for ambiguity. Using the language pervasively is itself the test of the model.
  _Source: https://martinfowler.com/bliki/UbiquitousLanguage.html (Evans quote: "Domain experts should object to terms..."; "the language and model should evolve")_
- **Claim:** For AI agents, a glossary file is a context document that prevents vocabulary drift — an agent encountering `booking`, `appointment`, and `slot` for the same concept treats them as three distinct concepts unless told otherwise. Pinning vocabulary reduces hallucination surface area.
  _Source: https://aipatternbook.com/ubiquitous-language ("AI agents treat names as hard signals"; "A well-maintained glossary is a cheap, high-leverage hallucination reducer")_
- **Claim:** The glossary should be devoid of implementation details — it is a glossary and nothing else. Definitions are one or two sentences: define what a term IS, not what it does. Only project-specific domain terms belong; general programming concepts don't.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/CONTEXT-FORMAT.md (Language rules: opinionated, tight, project-specific only)_

## 2. BOUNDED CONTEXT = AGENT WORK-UNIT

- **Claim:** A Bounded Context is a boundary around one part of the system with its own consistent model and ubiquitous language. When the language changes between groups, you need a different model. Each bounded context can have its own CONTEXT.md.
  _Source: https://martinfowler.com/bliki/BoundedContext.html ("models act as Ubiquitous Language... you need a different model when the language changes")_
- **Claim:** A bounded context is a natural unit of work for an agent. Agents excel inside a well-scoped boundary and hallucinate across incompatible domains — so the boundary is the guardrail.
  _Source: https://www.learninternetgrow.com/domain-driven-design-ai-agents ("bounded contexts as agent work-units")_
- **Claim:** A "context map" (CONTEXT-MAP.md) lists all bounded contexts, where each lives, and how they relate. Single-context repos have one root CONTEXT.md; multi-context repos have a CONTEXT-MAP.md plus per-context CONTEXT.md files.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/CONTEXT-FORMAT.md (Single vs multi-context repos)_

## 3. INVARIANTS AS ENFORCEMENT GATES

- **Claim:** An aggregate is a cluster of objects with a consistency boundary and a set of invariants — business rules that must always hold. Checking invariants at the aggregate root on every state change is the enforcement mechanism.
  _Source: https://www.learninternetgrow.com/domain-driven-design-ai-agents ("Aggregate invariants as enforcement gates"); https://martinfowler.com/bliki/DDD_Aggregate.html_
- **Claim:** For agents, don't trust an agent's confidence score — validate its output against domain invariants and types. A structured domain model creates a two-way filter: shapes input going in, validates output coming out. Invariants are hard gates; confidence is probabilistic.
  _Source: https://www.learninternetgrow.com/domain-driven-design-ai-agents ("don't trust an agent's confidence score — validate its output against your domain invariants and types")_

## 4. ANTI-CORRUPTION LAYERS AS SEMANTIC FIREWALLS

- **Claim:** An anti-corruption layer (ACL) is a translation layer that converts one context's model into another's, extracting only what's needed and leaving each context's model clean. When meanings leak across boundaries, you get subtle, maddening bugs.
  _Source: https://www.learninternetgrow.com/domain-driven-design-ai-agents ("Anti-corruption layers as semantic firewalls")_
- **Claim:** Used between agent contexts, an ACL becomes a semantic firewall: it stops one agent's domain assumptions from contaminating another's, so each specialist keeps its own coherent worldview.
  _Source: https://www.learninternetgrow.com/domain-driven-design-ai-agents ("stops one agent's domain assumptions from contaminating another's")_

## 5. ADRs: RECORD DECISIONS SPARINGLY

- **Claim:** Architectural Decision Records (ADRs) record decisions that are hard to reverse, surprising without context, and the result of a real trade-off. Offer them sparingly — all three criteria must be true. An ADR can be a single paragraph.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/ADR-FORMAT.md_
- **Claim:** ADRs live in `docs/adr/` with sequential numbering (`0001-slug.md`). Scan for the highest existing number and increment by one. Create the directory lazily — only when the first ADR is needed.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/ADR-FORMAT.md_

## Canonical primary source URLs
- Martin Fowler — Ubiquitous Language: `https://martinfowler.com/bliki/UbiquitousLanguage.html`
- Martin Fowler — Domain Driven Design: `https://martinfowler.com/bliki/DomainDrivenDesign.html`
- Martin Fowler — Bounded Context: `https://martinfowler.com/bliki/BoundedContext.html`
- Martin Fowler — Aggregates: `https://martinfowler.com/bliki/DDD_Aggregate.html`
- Encyclopedia of Agentic Coding Patterns — Ubiquitous Language: `https://aipatternbook.com/ubiquitous-language`
- "Domain-Driven Design for AI Coding Agents" (learninternetgrow.com): `https://www.learninternetgrow.com/domain-driven-design-ai-agents`
- Matt Pocock — domain-modeling skill: `https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/SKILL.md`
- Matt Pocock — CONTEXT-FORMAT.md: `https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/CONTEXT-FORMAT.md`
- Matt Pocock — ADR-FORMAT.md: `https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/ADR-FORMAT.md`

---

*Generated by retrieving and reading the primary sources listed above.*
