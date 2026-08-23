---
name: discovery
description: Chart a shared map of decision tickets from a loose requirement, resolving one ticket per session until the path to a spec is clear.
when_to_use: Refine a loose requirement into a clear path forward through iterative discovery
disable-model-invocation: true
---

Charts a discovery map from a loose requirement, then works through decision tickets **one per session** until the frontier is clear and `/to-spec` can synthesize a spec. Discovery answers *what should we build and how*, not *how do we build it*.

## When to activate

- `/bootstrap` has been run (so `/discovery` knows the issue-tracker backend). If `docs/agents/issue-tracker.md` is absent, defaults to `local-markdown` and reminds you to run `/bootstrap`.
- You have a loose requirement and the path to a solution isn't clear yet.
- The effort may span multiple agent sessions — each session resolves one ticket.

## The discovery model — HITL vs AFK

Every ticket is one of four types (matching Example Mapping):

| Type | Category | How resolved |
|------|----------|-------------|
| **Rule** | HITL | acceptance criteria / constraints — a grilling round with you |
| **Example** | HITL | concrete scenarios illustrating a rule — a grilling round with you |
| **Question** | HITL | unknowns blocking scenario writing — a grilling round with you |
| **Research** | AFK | facts outside the codebase — a `/research` subagent |

**HITL** (high-touch) means a live conversation with you is the resolution. The agent never answers its own HITL questions — that breaks the model. **AFK** (auto) tickets resolve autonomously via subagent.

**Dependency edges** block tickets: a ticket waits on every ticket it depends on. The **frontier** is the open, unblocked tickets. **Fog** is suspected questions you can tell are coming but can't yet phrase sharply — leave fog whole until it crystallizes.

## One ticket per session

Discovery spans multiple sessions. **Never resolve more than one ticket per session**, with the exception of Research (AFK) tickets, which resolve in parallel via subagent. Each session picks up the map and works the frontier.

## Process

The issue-tracker backend is read from `docs/agents/issue-tracker.md` (written by `/bootstrap`). It controls *where the map and tickets live* and *how resolutions are recorded* — not the map's content.

### 1. Chart the map

**Done when:** the map exists (as a `discovery-map` issue for `github`, or at `docs/specs/<feature>-discovery.md` for `local-markdown`) with frontier tickets published and research subagents dispatched; no ticket is resolved during charting.

1. **Read `$ARGUMENTS`** as the loose requirement.
2. **Name the destination** with the user — one or two lines that every session orients to. This is the spec this effort converges on.
3. **Read `CONTEXT.md`** (if present) for ubiquitous language.
4. **Map the frontier** — use `/grilling` breadth-first: fan out across the requirement, surfacing all open rules, examples, and questions you can state now. Batch related questions. Anything you can't yet phrase sharply goes into Fog.
5. **Create the map** from the template at `references/discovery-map-template.md`. For `github`: create a GitHub issue labeled `discovery-map` using the template as its body. For `local-markdown`: write it to `docs/specs/<feature>-discovery.md`.
6. **Publish frontier tickets** per the backend: if `github`, raise each as a child issue of the map issue (`gh issue create --parent <map-number> --label discovery`), linked by name (title+URL) in the map body; otherwise (`local-markdown`), tickets live as frontier sections in the map.
7. **Fire research subagents** for any Research (AFK) tickets. Findings land at `docs/research/<slug>-findings.md`, linked from the map.

### 2. Work through the map

**Done when:** all frontier tickets resolved, fog graduated or ruled out, frontier empty.
User invokes with the map (issue number/URL for `github`, file path for `local-markdown`) or a specific ticket. Without a named ticket, pick the first frontier ticket in order.

1. **Load the map** — for `github`, `gh issue view <map-number>` (low-res: just the body); for `local-markdown`, read `docs/specs/<feature>-discovery.md`.
2. **Claim the ticket** — assign it to yourself so concurrent sessions skip it.
3. **Resolve the ticket** — call `/grilling` (for HITL) or `/research` (for AFK), following that skill's process. Capture the resolution into **Decisions-so-far**.
4. **Record per backend** — if `github`, comment + close the issue, then append a name+link entry to the map's Decisions-so-far; otherwise update the frontier note in the map.
5. **Publish new tickets** — as the resolution clears fog, graduate specifiable questions into fresh frontier tickets. Rule questions beyond the destination go to **Out of scope**.
6. Repeat 1–5 until the frontier is empty.

### 3. Hand off to /to-spec

**Done when:** the frontier is empty and the destination is clear enough to synthesize into a spec.

Link the map from `docs/specs/<feature>.md`'s header. Hand off to `/to-spec` with the map (issue/URL or file path) and the resolved decisions.

## Worked example

Input: "Let users schedule posts for future publishing."

- **Chart**: Read `$ARGUMENTS` → "schedule posts." Destination = "Schedule posts for future publishing as a ready-for-agent spec." `/grilling` with the user surfaces: Rule "posts can be scheduled up to 90 days ahead" (HITL), Example "schedule for tomorrow → publishes automatically" (HITL), Research "does the current queue support delayed processing?" (AFK). Fog: "how to handle edits to scheduled posts" (depends on the Rule). Map created (as `discovery-map` issue or local file) with 3 frontier tickets + fog. Research subagent dispatched.
- **Work**: Session 1 resolves the Rule via `/grilling`. Session 2 resolves the Example. Research (AFK) resolves in parallel. Session 3 resolves the Question; fog graduates: "edits to scheduled posts" becomes a new Question ticket, resolved in session 4.
- **Handoff**: Frontier empty. `/to-spec` receives the resolved map + decisions, writes `docs/specs/scheduled-posts.md`.
