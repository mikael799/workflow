---
name: grilling
description: Resolve a single discovery ticket through one round of targeted, Socratic questions — state the question + recommended answer, probe for edge cases, capture the resolution. Called by /to-spec for Rule/Example/Question tickets.
when_to_use: Resolve a discovery ticket, drill into a question through targeted Q&A
---

Grilling is the conversation technique for resolving a single discovery ticket — a **Rule**, **Example**, or **Question** — through one focused round of Socratic questions. You state a sharp question + a recommended answer, probe for an edge case or two, and capture what gets confirmed or corrected. No guessing; unknowns surface to the human.

## When to activate

- Called by `/to-spec` when **Work through the map** resolves a Rule/Example/Question ticket.
- The user says "drill into this" or "resolve this question."
- You need one bite at a domain concept, not a free-form interview.

Facts outside the codebase? Fire `/research` instead of grilling.

## Process

### 1. State the question + recommended answer

Start with the ticket's question and your best-guess answer. Frame it so the user can confirm in one word or correct in one sentence:

> "Question: {sharp question} Recommended: {answer}. Correct, or did I miss something?"

### 2. Probe (1–2 targeted follow-ups)

Don't re-ask the whole question. Ask one or two **edge-case** or **boundary** follow-ups that test the answer's limits:

- "What about [edge case]?"
- "Is that always true, or only when [condition]?"
- "Could [edge case] flip this?"

### 3. Capture the resolution

Write the confirmed or corrected answer as a one-liner back into the map's **Decisions-so-far**, and ask: *does this now unblock the next frontier ticket?*

## Sizing

**One round.** You get: state + recommend + probe + capture. That's it. If deeper digging is needed, create a new ticket on the frontier — don't extend the current round.

## Keep it tight

- **Unknown → Research ticket**: if you can't answer, flag it and write a Research ticket.
- **Scoped**: stay inside the destination in `docs/specs/<feature>-discovery.md`; new questions graduate from fog into fresh tickets.
- **1–2 probes max**: one or two edge-case follow-ups, then capture and hand back.
- **Re-use**: reference the question already stated in step 1.

## Worked example

Ticket: *"Can users edit a scheduled post after creation?"*

- **State + recommend:** "Can users edit a scheduled post after creation? Recommended: yes, they can change the title and time but not the audience. Right?"
- **Probe:** "What if the post is less than 24 hours from its scheduled time — does the restriction on time changes kick in?"
- **Capture:** "Confirmed: edits allowed until 24h before publish. Time changes blocked within that window. Unlocks the 'edit scheduled post' ticket."
- **Handoff to `to-spec`:** "Does this clear the next frontier ticket?" — yes, the date-validation Question is now unblocked.
