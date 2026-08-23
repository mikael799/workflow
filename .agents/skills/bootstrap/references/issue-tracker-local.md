---
backend: local-markdown
labels:
  discovery: []
  ready_for_agent: ready-for-agent
domain_docs_layout: single-context
---

# Issue tracker: Local markdown

Tickets for this repo are tracked as Markdown in-repo, not as GitHub issues. Good for solo projects or repos that want to keep all work in-repo.

## Where things live

- **Discovery map:** `docs/specs/<feature>-discovery.md` (the canonical in-repo index of rules, examples, frontier tickets, fog, out-of-scope).
- **Tickets:** tracked inline as frontier sections in the discovery map (no separate files, no CLI).
- **Spec:** `docs/specs/<feature>.md`.

## How the skills use this

- `/discovery`, when `backend: local-markdown`, keeps frontier tickets as sections in the Markdown discovery map and creates no external issues. The Research ticket is still handled by firing a `/research` subagent; its output lands at `docs/research/<slug>-findings.md` and is linked from the map.
- No `gh` calls are made.

## Switching later

To move to GitHub, re-run `/bootstrap`, pick `github`, and the frontmatter flips. Existing `docs/specs/` and `docs/research/` artifacts are untouched.
