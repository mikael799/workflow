---
backend: github
labels:
  discovery: [discovery]
  ready_for_agent: ready-for-agent
domain_docs_layout: single-context
---

# Issue tracker: GitHub

Issues and tickets for this repo live as GitHub issues. Use the `gh` CLI for all operations; the repo is inferred from `git remote -v` (and `gh` resolves it automatically inside a clone).

## Conventions

- **Create an issue:** `gh issue create --title "..." --body "..." --label discovery`. Use a heredoc for multi-line bodies.
- **Read an issue:** `gh issue view <number> --comments`, inspecting labels.
- **List open discovery tickets:** `gh issue list --state open --label discovery --json number,title,body,labels`.
- **Comment:** `gh issue comment <number> --body "..."`.
- **Apply / remove labels:** `gh issue edit <number> --add-label "..."`.
- **Close:** `gh issue close <number> --comment "..."`.

## How the skills use this

- `/to-spec` raises each frontier ticket (and the data-source Research ticket) as a GitHub issue labeled `discovery`, and links the issue number (`[#<n>]`) from the in-repo Markdown discovery map at `docs/specs/<feature>-discovery.md`. The map stays the canonical index; the issues are the conversation surface.
- `/to-spec` resolves a ticket by commenting on the issue, applying the `ready-for-agent` label, then closing it (with `[#<n>]` in the map).
- When the spec at `docs/specs/<feature>.md` is tagged `ready-for-agent`, `/to-spec` raises a `ready-for-agent` issue linking back to the spec.
- `/code-review` reads the PR diff as usual; it does not scan open issues.

GitHub shares one number space across issues and PRs, so `#42` may be either: `gh pr view 42` then fall back to `gh issue view 42`.
