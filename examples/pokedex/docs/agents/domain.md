# Domain Docs

How the engineering skills consume this repo's domain documentation when exploring the codebase. Read these before exploring; if any are absent, proceed silently — don't flag their absence or suggest creating them upfront.

## Before exploring, read these

- **`CONTEXT.md`** at the repo root, or the per-context files **`CONTEXT-<context>.md`** when the repo has multiple bounded contexts.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in.

## File structure

Single-context repo (default, the common case):

```
/
├── CONTEXT.md
├── docs/
│   └── adr/
│       └── 0001-<slug>.md
└── src/
```

Multi-context layout (when the repo has more than one bounded context): one `CONTEXT-<context>.md` per context at the root, plus repo-wide ADRs. See `.agents/skills/domain-modeling/SKILL.md` ("Multiple bounded contexts").

```
/
├── CONTEXT-ordering.md
├── CONTEXT-billing.md
├── docs/
│   └── adr/                       ← system-wide decisions
└── src/
```

## Use the glossary's vocabulary

When output names a domain concept (issue title, test name, refactor proposal, hypothesis), use the term as defined in `CONTEXT.md`. Don't drift to synonyms the glossary explicitly avoids.

## Flag ADR conflicts

If output contradicts an existing ADR, surface it explicitly rather than silently overriding: "Contradicts ADR-0007 (...), but worth reopening because…"

## Consumer rule for `docs/agents/issue-tracker.md`

The first time any skill needs the backend, it reads `docs/agents/issue-tracker.md` (written by `/setup`) and respects its `backend` + `domain_docs_layout` frontmatter. If the file is absent, a skill defaults to **single-context** domain docs and a **local-markdown** ticket behavior, and reminds the user to run `/setup`.
