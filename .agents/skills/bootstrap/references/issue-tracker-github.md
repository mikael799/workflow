---
backend: github
labels:
  discovery: [discovery]
  map: discovery-map
  ready_for_agent: ready-for-agent
domain_docs_layout: single-context
---

# Issue tracker: GitHub

Issues and tickets for this repo live as GitHub issues. Use the `gh` CLI for all operations; the repo is inferred from `git remote -v` (and `gh` resolves it automatically inside a clone).

## Where things live

- **Discovery map:** a GitHub issue labeled `discovery-map` — the canonical index of the effort. Its body is the map template (Destination, Notes, Decisions-so-far, Frontier, Fog, Out of scope).
- **Frontier tickets:** child issues of the map (link via `--parent <map-issue-number>`), labeled `discovery`. Each is a question whose answer is a decision, not code.
- **Spec:** `docs/specs/<feature>.md` (always a local file, handed to `/bdd`).

## How the skills use this

- **Chart the map** — create a GitHub issue with label `discovery-map` using the map template as its body. Create each frontier ticket as a child issue (`gh issue create --parent <map-number> --label discovery`).
- **Blocking edges** use GitHub's native issue-dependencies feature (`gh issue edit <n> --add-blocker <m>`). This renders the frontier visually in GitHub's UI, so contributors see what's takeable without opening the map.
- **Refer by name** — in the map and in conversation, link each ticket by title + issue URL, never a bare `#<n>`. Example: `[Decide max scheduling horizon](https://github.com/owner/repo/issues/42)`.
- **Claiming** — assign the ticket to yourself before any work (`gh issue edit <n> --add-assignee @me`); an open, unassigned `discovery` ticket is unclaimed.
- **Resolutions** — comment on the issue with the answer, apply label `ready-for-agent`, then close it. Append a name+link entry to the map's **Decisions-so-far** section by editing the map issue body (`gh issue edit <map-number> --body "$(cat ...)"`).
- When the spec at `docs/specs/<feature>.md` is tagged `ready-for-agent`, `/to-spec` raises a `ready-for-agent` issue linking back to the spec.
- `/code-review` reads the PR diff as usual; it does not scan open issues.

GitHub shares one number space across issues and PRs, so `#42` may be either: `gh pr view 42` then fall back to `gh issue view 42`.
