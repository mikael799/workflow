---
backend: other
labels:
  discovery: []
  ready_for_agent: ready-for-agent
domain_docs_layout: single-context
---

# Issue tracker: Other

This repo tracks work somewhere other than GitHub/local-markdown. `/discovery` cannot auto-publish tickets for this backend; it writes the discovery map as a local file at `docs/specs/<feature>-discovery.md` (since there is no API to push to your tracker) and then **pauses to ask how you want each ticket recorded** in your system.

## Your workflow (fill this in during /bootstrap)

_Describe, in one paragraph, how this repo records work items (ticket system, commands to create/read/list, and the label or status vocabulary)._ For example:

> Issues live in Linear under team "Platform". Create with `linear issue create "…"`, list with `linear issues`, tag with label `discovery`. Statuses are `Todo` / `In Progress` / `Done`; "claimed" = assignee set.

## How the skills use this

- `/discovery` writes the map to `docs/specs/<feature>-discovery.md`; `/to-spec` writes the spec to `docs/specs/<feature>.md`.
- For each frontier ticket and the Research ticket, `/discovery` asks how to record it in your system, then links the resulting external reference from the map.
- `/code-review` reads the PR diff as usual; adapt its workflow per your paragraph above.

## Switching later

Re-run `/bootstrap` and pick `github` or `local-markdown` to get automated publishing back.
