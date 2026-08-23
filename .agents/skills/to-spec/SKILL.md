---
name: to-spec
description: Synthesize a resolved discovery map or conversation into a ready-for-agent spec. No discovery — that's /discovery's job.
when_to_use: Produce a ready-for-agent spec from already-resolved decisions
disable-model-invocation: true
---

Synthesizes what's already resolved (from `/discovery`'s cleared map, or the current conversation) into a `ready-for-agent` spec at `docs/specs/<feature>.md`. **Does not do discovery** — if the path to a solution isn't clear, run `/discovery` first.

## When to activate

- `/discovery` has cleared the frontier (all tickets resolved, decisions captured), or the current conversation already covers the full topic.
- The user has a requirement + resolved decisions and wants a structured spec ready for `/bdd`.

## Process

### 1. Explore the repo

- Read `$ARGUMENTS` to identify the feature name.
- If `/discovery` ran, load the cleared map (issue number/URL for `github`, file path for `local-markdown`).
- **Gate:** if the discovery map still has open frontier tickets, stop — do not synthesize a spec from an unresolved map. Hand back to `/discovery` until the frontier is empty. This is the entry exit criterion; a half-baked map must not flow downstream.
- Read `CONTEXT.md` (if present) for ubiquitous language.
- Identify the SUT boundary: what the feature reads / writes / observes.

**Done when:** the spec destination is named, the cleared map is loaded, and the frontier is empty.

### 2. Sketch the seams

Propose the seams at which you'll test — the public interfaces or boundaries where behavior is observed. Prefer existing seams over new ones; use the highest seam possible. The ideal number is one.

Check with the user that these match their expectations before writing tests.

### 3. Write the spec

Synthesize the resolved decisions into `docs/specs/<feature>.md` using the template at `references/ready-for-agent-spec.md`:

<spec-template>

## Problem Statement

The problem, from the user's perspective.

## Solution

The solution, from the user's perspective.

## User Stories

1. As an <actor>, I want a <feature>, so that <benefit>
   (cover all discovered rules and examples)

## Implementation Decisions

- Modules that will be built/modified
- Interfaces of those modules that will be modified
- Technical clarifications
- Architectural decisions
- API contracts

Do NOT include specific file paths or code snippets — they go stale fast. Exception: if a prototype produced a snippet that encodes a decision more precisely than prose (state machine, schema, type shape), inline it within the relevant decision with a brief note.

## Testing Decisions

- What makes a good test (only test external behavior, not implementation details)
- Which modules will be tested
- Prior art for the tests

## Out of Scope

## Further Notes

</spec-template>

### 4. Tag and link

Link the spec from the discovery map. Tag it `ready-for-agent` — if `github`, raise a `ready-for-agent` issue linking back to `docs/specs/<feature>.md`.

### 5. Hand off to /bdd

`/bdd` reads the spec, writes `docs/qa/<feature>.md` + `docs/gherkin/<feature>.feature`.

## Worked example

Input: cleared discovery map for "schedule posts for future publishing."

- **Explore**: map says "90-day max, edits until 24h before publish, queue supports delayed processing." Repo has an existing `scheduler` module + cron job.
- **Seams**: `schedulePost(date, content)` public API — check with user, confirmed.
- **Spec**: `docs/specs/scheduled-posts.md` — Problem/Sol from user's perspective, 5 user stories covering scheduling, edits, max-horizon, empty queue, date validation. Implementation decisions: reuse `scheduler` module, new `ScheduledPost` entity. Testing decisions: test through `schedulePost()` API, prior art in `tests/unit/scheduler.test.ts`. Out of scope: editing audience after scheduling.
- **Handoff**: `/bdd` reads the spec, writes `docs/qa/scheduled-posts.md` + `docs/gherkin/scheduled-posts.feature`.
