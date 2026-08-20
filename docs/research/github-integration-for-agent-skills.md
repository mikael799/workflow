# GitHub Integration Patterns for Agent Skills
*Research summary drawn from primary sources: Matt Pocock's Wayfinder and setup-matt-pocock-skills skills.*

## Scope & sources

This report answers: how do Wayfinder-style agent skills tie into GitHub for claiming/closing tickets, and how can a local skill pipeline adopt the same pattern? What is the tracker abstraction, the claim/close mechanics, the PR workflow, and what setup is required?

Primary sources: Matt Pocock's Wayfinder SKILL.md and setup-matt-pocock-skills SKILL.md; GitHub CLI documentation patterns.

---

## 1. THE TRACKER ABSTRACTION

- **Claim:** Wayfinder skills are tracker-agnostic. They don't hardcode GitHub — they read the issue tracker config from `docs/agents/issue-tracker.md`, which records where issues live (GitHub via `gh`, GitLab via `glab`, local markdown under `.scratch/`, or "other" described as freeform prose). The same skill logic runs regardless of backend.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md ("Issue tracker: where issues live; pick the place you actually track work for this repo")_

- **Claim:** A one-time `setup-matt-pocock-skills` skill (user-invoked, `disable-model-invocation: true`) configures the tracker, triage labels, and domain doc layout. It writes `docs/agents/issue-tracker.md` plus seed templates, and adds an `## Agent skills` block to `CLAUDE.md` or `AGENTS.md`.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md (Process sections 1-5)_

- **Claim:** If no tracker has been provided, the skills default to the local-markdown tracker — issues live as files under `.scratch/<feature>/`, claimed by filename assignment, closed by file rename/move.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md ("If no tracker has been provided, default to the local-markdown tracker")_

## 2. GITHUB WORKFLOW (CLAIM + CLOSE)

- **Claim:** The Wayfinder map is a single GitHub issue labeled `wayfinder:map`. Each decision ticket is a child issue of the map (GitHub's "parent issue" / sub-issue feature). The tracker config records this in `docs/agents/issue-tracker.md`.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md (The Map section)_

- **Claim:** A session **claims** a ticket by assigning it to itself before any work (`gh issue assign <id> --assignee @me`). An open, unassigned ticket is unclaimed — concurrent sessions skip claimed tickets.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md ("A session claims a ticket by assigning it to the dev driving the map, first, before any work")_

- **Claim:** A session **resolves** a ticket by: (1) posting the answer as a resolution comment, (2) closing the issue (`gh issue close`), (3) appending a context pointer to the map's "Decisions so far" section.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md (Work through the map, step 4)_

- **Claim:** **Blocking** uses GitHub's native "blocked by"/"blocks" relationship (not a body convention), because it renders the frontier visually in GitHub's own UI. The frontier = open, unblocked, unassigned child issues — found by GitHub issue query.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md ("Blocking uses the tracker's native dependency relationship... renders the frontier visually")_

- **Claim:** **Research** tickets are resolved in parallel: the agent spins up subagents that call `/research`, capture findings on a throwaway `research/<name>` branch, and link the branch from the ticket.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md (Chart the map, step 5)_

## 3. PR WORKFLOW

- **Claim:** The setup skill carries a "PRs as a request surface" flag, **defaulted off**. When off, the system tracks work via issues only — PRs are a separate manual step. A user who wants external PRs in the triage queue can flip the flag.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md ("The GitHub and GitLab templates carry a 'PRs as a request surface' flag, defaulted off")_

- **Claim:** The Wayfinder/implement pipeline doesn't create PRs automatically out of the box — work happens on branches (research branches for subagents) and issues track decisions. Linking PRs to issues (via "fixes #123" syntax) is part of the GitHub-native resolution flow, not baked into the skill.
  _Source: implied by tracker config; Wayfinder resolution = comment + close + link, not PR creation_

## 4. PREREQUISITES

- **Claim:** GitHub integration requires (a) a `git remote` pointing at github.com, and (b) the `gh` CLI authenticated (`gh auth login`). The setup skill detects the remote and proposes GitHub if present.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md (Explore: "git remote -v and .git/config")_

- **Claim:** Our project currently has **no GitHub remote**, **no `.scratch/` directory**, and **no `CLAUDE.md`/`AGENTS.md`** — so the local-markdown tracker fallback would apply until configured otherwise.
  _Source: local repo inspection (git remote -v, ls .scratch/, ls CLAUDE.md AGENTS.md)_

## 5. WHY "PRS OFF" DOESN'T MEAN "NO PRs"

- **Claim:** Matt's "PRs as a request surface: no" flag controls whether **external PRs** (from outside contributors) enter the `triage` skill's queue as feature-request tickets. It is NOT a statement against agents creating their own PRs. The flag being off simply means external PRs don't go through triage — it has nothing to do with whether the agent's `implement` phase should open a PR.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/issue-tracker-github.md ("Set to yes if this repo treats external PRs as feature requests")_

- **Claim:** Wayfinder is explicitly a planning tool ("Plan, don't do") — it produces **decisions as issues**, not deliverables as PRs. The PR workflow belongs to a downstream implementation phase. Matt separates planning (issues) from delivery (PRs) by design phase, not by principle.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md ("Wayfinder is planning by default... produce decisions, not deliverables")_

## 6. BROADLY-USED PR WORKFLOW PATTERNS

- **Claim:** GitHub's own Agentic Workflows platform operationalizes the claim/assign/close cycle: "Issue Monster" assigns issues to asynchronous coding agents one at a time (a task dispatcher); "Issue Arborist" links related issues as sub-issues; "Mergefest" auto-merges main into PR branches. Assignment = claim; closing the issue = done.
  _Source: https://github.blog/ai-and-ml/automate-repository-tasks-with-github-agentic-workflows/ ("Issue Monster - Assigns issues to the asynchronous GitHub Copilot coding agent one at a time")_

- **Claim:** Claude Code, Codex (on Copilot), and Cline all follow the same PR workflow: assigned issue → agent creates branch → implements → opens draft PR → responds to review feedback iteratively → human merges. An arXiv empirical study of 567 Claude Code PRs across 157 repos found an 83.8% merge rate (vs 91% for human PRs), with 54.9% merged without revision.
  _Source: https://arxiv.org/html/2509.14745v1 (abstract + Section 2-4)_

- **Claim:** The biggest rejection reasons for agent PRs are process/logistical, not code quality: alternative solutions already chosen (12.1%), obsolete PRs (3.3%), oversized PRs (3.3%), and verification-only submissions (5.5%). Technical code flaws account for only 4.4% of rejections.
  _Source: https://arxiv.org/html/2509.14745v1 (Section 4.2, Table 3)_

- **Claim:** Common revision drivers when PRs ARE accepted: bug fixes (45.1%), docs (27.4%), refactoring (25.7%), style (22.1%), version/chore bumps (19.9%). 41.1% of revision commits are co-authored by the agent — humans and agents collaborate iteratively on the same PR.
  _Source: https://arxiv.org/html/2509.14745v1 (Section 4.4, Table 4)_

- **Claim:** Agent PRs are larger than human PRs (median 48 vs 24 lines added) with longer descriptions (median 355 vs 56 words). Reviewers recommend splitting multi-purpose PRs into smaller, focused submissions to reduce rejection risk.
  _Source: https://arxiv.org/html/2509.14745v1 (Section 4.1; Section 5.2 developer implications)_

- **Claim:** The "fixes #NNN" GitHub syntax auto-closes an issue when its linked PR merges — this is how planning issues (from Wayfinder/decisions) connect to implementation delivery (PRs) in a single lifecycle.
  _Source: GitHub docs — https://docs.github.com/issues/tracking-your-work-with-issues/linking-a-pull-request-to-an-issue_

## 7. IMPLICATIONS FOR THIS PROJECT'S PIPELINE

- **Claim:** The full lifecycle maps cleanly to GitHub: `to-spec`/`wayfinder` creates planning **issues** (map + child tickets) → agents **claim** by assigning to themselves → `implement` creates a **branch** from the issue → opens a **PR** with "fixes #NNN" → `code-review` runs on the PR → human merges → issue **auto-closes**.
  _Source: synthesized from Sections 3-6_

- **Claim:** Two guardrails from the empirical study apply here: keep PRs small (the user's "small, self-contained task" preference matches agent PR rejection patterns), and encode project conventions in instruction files (CLAUDE.md/AGENTS.md) to reduce style/refactor revisions.
  _Source: https://arxiv.org/html/2509.14745v1 (Section 5.2 developer implications)_

## 5. OPTIONS FOR THIS PROJECT (revised)

- **Claim (Option A — local-markdown, no GitHub setup):** Use the Wayfinder local-markdown fallback: issues as files under `.scratch/<feature>/`, claimed by filename assignment, resolved by moving to a "Decisions" subdirectory. No `gh` CLI or remote required. Best for solo/local work.
  _Source: Wayfinder local-markdown tracker pattern_

- **Claim (Option B — GitHub integration):** Add a setup step that writes `docs/agents/issue-tracker.md` with GitHub config, ensures `gh` CLI is authenticated, and configures `to-spec`/`wayfinder` to use `gh issue create` / `gh issue assign` / `gh issue close`. Map = GitHub issue with `wayfinder:map` label; tickets = child issues. Best for multi-developer teams — matches the user's mental model of create ticket → assign → issue → branch → PR → review → merge → close.
  _Source: Wayfinder + GitHub pattern; user mental model_

---

## Canonical primary source URLs
- Matt Pocock — Wayfinder skill: `https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md`
- Matt Pocock — setup-matt-pocock-skills: `https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md`
- GitHub CLI: `https://cli.github.com/manual/`

---

*Generated by retrieving and reading the primary sources listed above.*
