---
backend: other
labels:
  discovery: []
  ready_for_agent: ready-for-agent
domain_docs_layout: single-context
---

# Issue tracker: Other

This repo tracks work somewhere other than GitHub/local-markdown. `/to-spec` cannot auto-publish tickets for this backend; it writes the in-repo Markdown discovery map and spec as usual, then **pauses to ask how you want each ticket recorded**.

## Your workflow (fill this in during /setup)

_Describe, in one paragraph, how this repo records work items (ticket system, commands to create/read/list, and the label or status vocabulary)._ For example:

> Issues live in Linear under team "Pokedex". Create with `linear issue create "…"`, list with `linear issues`, tag with label `discovery`. Statuses are `Todo` / `In Progress` / `Done`; "claimed" = assignee set.

## How the skills use this

- `/to-spec` writes `docs/specs/<feature>-discovery.md` and `docs/specs/<feature>.md` as normal.
- For each frontier ticket and the Research ticket, `/to-spec` asks how to record it in your system, then links the resulting external reference from the map.
- `/code-review` reads the PR diff as usual; adapt its workflow per your paragraph above.

## Switching later

Re-run `/setup` and pick `github` or `local-markdown` to get automated publishing back.
