---
name: to-spec
description: Chart a BDD discovery map from a loose requirement to a ready-for-agent spec, resolving discovery questions one at a time until rules, examples, and edge cases are surfaced for /bdd to turn into Gherkin. Use when a requirement needs refinement into acceptance criteria before testing.
when_to_use: Refine a loose requirement into a spec, run BDD discovery, surface rules and edge cases, prepare acceptance criteria for Gherkin, discover examples from a product question
disable-model-invocation: true
---

A loose idea has arrived, wrapped in fog: the path from here to a **spec** you can hand to `/bdd` isn't visible yet. This skill charts the way as a **discovery map**, then works its **discovery tickets** (questions whose resolution is a decision or example, not code to write) one at a time until the spec is ready.

The destination is always the same shape: a `ready-for-agent` spec at `docs/specs/<feature>.md`. The map is domain-agnostic: a product feature, a data migration, a workflow change — anything `/bdd` can turn into Gherkin.

## Discover, don't do

This skill is **discovery** by default: each ticket resolves a question, and the map is done when the frontier is clear, with all rules, examples, and edge cases captured. The pull to just write code is the signal you've reached the edge of the map and it's time to hand off to `/bdd`.

## Refer by question

Every discovery ticket has a **name**: its title. In everything you read, refer to it by name, never by a bare file number or slug.

## The Discovery Map

The discovery map is a single Markdown file at `docs/specs/<feature>-discovery.md`. It is an **index**, not a store: it lists what's been resolved and points at where the detail lives.

### The map body

```markdown
## Destination

<one line: the spec this discovery converges on>

## Notes

<domain; ubiquitous language from CONTEXT.md; skills to consult; standing preferences>

## Decisions so far

- <resolved ticket name>: <one-line gist of the answer>

## Frontier

<!-- open tickets whose prerequisites are settled --
each is a question you can ask without guessing at answers you haven't heard yet -->

### <ticket name — a sharp question>
<the question, sized for one round; recommended answer>

## Fog

<!-- suspected questions you can tell are coming but can't yet phrase sharply -->

## Out of scope

<!-- work ruled beyond the destination -->
```

### Discovery tickets

Each ticket is a **question** that needs resolution before `/bdd` can write Gherkin. Sized to one grilling round.

Each ticket carries one of four types (matching Example Mapping):

- **Rule** (blue): acceptance criteria / constraints. Resolved through conversation.
- **Example** (green): concrete scenarios that illustrate a rule. Resolved through conversation.
- **Question** (red): unknowns that block scenario writing. Resolved through conversation or research.
- **Research** (AFK): facts from outside the codebase. Fire a subagent calling `/research`.

Use **dependency edges** to block tickets: a ticket waits on every ticket it depends on. The **frontier** is the open, unblocked, unclaimed tickets.

## Fog of war

The map is _deliberately_ incomplete: don't chart what you can't yet see. Beyond the live tickets lies the **fog**: questions you can tell are coming but can't yet phrase sharply. Resolving a ticket clears the fog ahead of it, graduating whatever's now specifiable into fresh tickets, one at a time, until the spec is ready and no tickets remain.

**Fog or ticket?** The test is whether you can state the question precisely now, _not_ whether you can answer it now. Don't pre-slice the fog into ticket-sized pieces.

## Out of scope

Fog only ever gathers _toward_ the spec. The destination fixes the scope, so work beyond it is out of scope. Out-of-scope work never graduates; it stays in the **Out of scope** section and returns only if the destination is redrawn.

## When to activate

- User has a loose requirement or product question and wants a spec ready for `/bdd`.
- Discovery needs to surface rules, concrete examples, and edge cases before Gherkin.
- The user says "refine this into a spec" or "let's figure out what this feature should do."

## Process

### Chart the map

User invokes with a loose idea.

1. **Name the destination.** What spec is this converging on?
2. **Read CONTEXT.md** (if it exists) for the project's ubiquitous language.
3. **Map the frontier.** Fan out across the requirement, surfacing the open rules, examples, and questions — and the first tickets takeable now. If this surfaces no fog, stop and ask the user how they'd like to proceed.
4. **Create the map** at `docs/specs/<feature>-discovery.md`: Destination and Notes filled in, Decisions-so-far empty, frontier populated, fog sketched.
5. **Create the tickets you can specify now.**
6. **Fire research subagents.** For each Research ticket, spin up a subagent that calls `/research`.
7. Stop: charting is one session's work; it hand-resolves nothing.

### Work through the map

User invokes with a map or a specific ticket. Without a ticket, pick the next frontier item.

1. Load the map (low-res view, not every ticket body).
2. Choose the ticket. If the user named one, use it. Otherwise take the first frontier ticket. Claim it before any work.
3. Resolve it via **grilling** (state question + recommended answer, probe 1–2 edges, capture the resolution). Research tickets fire a `/research` subagent instead.
4. Record the resolution in the map's Decisions-so-far.
5. Add newly-surfaced tickets; graduate fog that's now specifiable, clearing it from Fog. If a ticket sits beyond the destination, close it and record it in Out of scope.
6. Stop when the frontier is empty.

### Produce the spec

When all tickets are resolved, synthesize the map into `docs/specs/<feature>.md`:

```markdown
## Problem Statement

The problem, from the user's perspective.

## Solution

The solution, from the user's perspective.

## User Stories

1. As a <actor>, I want a <feature>, so that <benefit>
   (cover all discovered rules and examples)

## Implementation Decisions

- <modules, interfaces, technical decisions>

## Testing Decisions

- What makes a good test
- Which modules to test
- Prior art

## Out of Scope

## Further Notes
```

Link the spec from the map. Tag it `ready-for-agent`. Hand off to `/bdd`.

## Worked example

Input: "Let users schedule posts for future publishing."

- **Chart**: Destination = "Schedule posts for future publishing as a ready-for-agent spec." Frontier: Rule "posts can be scheduled up to 90 days ahead", Example "schedule for tomorrow → publishes automatically at that time", Research "does the current queue support delayed processing?". Fog: "how to handle edits to scheduled posts" (can't ticket — depends on Rule).
- **Work through**: Resolve the Rule via a grilling round. Fire `/research` subagent for the Research ticket. Graduate Fog: "edits to scheduled posts" is now a Question ticket.
- **Produce spec**: `docs/specs/scheduled-posts.md` with 5 user stories, testing decisions, out of scope. Tagged `ready-for-agent`.
- **Handoff**: `/bdd` reads the spec, writes `docs/qa/scheduled-posts.md` + `docs/gherkin/scheduled-posts.feature`.
