---
name: grilling
description: Resolve a single discovery ticket through one round of targeted, Socratic questions — state the question + recommended answer, probe for edge cases, capture the resolution. Called by /to-spec for Rule/Example/Question tickets; do not guess unknowns.
when_to_use: Resolve a discovery ticket, drill into a question through targeted Q&A, confirm or correct a recommended answer, one-round domain probing, BDD conversation technique
---

Grilling is the conversation technique for resolving a single discovery ticket — a **Rule**, **Example**, or **Question** — through one focused round of Socratic questions. You state a sharp question + a recommended answer, probe for an edge case or two, and capture what gets confirmed or corrected. No guessing; unknowns surface to the human.

## When to activate

- Called by `/to-spec` when **Work through the map** resolves a Rule/Example/Question ticket.
- The user says "drill into this" or "resolve this question."
- You need one bite at a domain concept, not a free-form interview.

Research tickets fire `/research` instead — never grill for facts you could look up.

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

**One round.** You get: state + recommend + probe + capture. That's it. If deeper digging is needed, that becomes a new ticket on the frontier — don't extend the round.

## Anti-patterns

- **Don't guess.** If you don't know, say so and write a Research ticket.
- **Don't scope-creep.** Stay inside the destination in `docs/specs/<feature>-discovery.md`. New questions graduate from fog, they don't hijack the round.
- **Don't over-probe.** Two follow-ups maximum before you capture and hand back to `to-spec`.
- **Don't re-ask.** The question was already stated in step 1.

## Worked example

Ticket: *"Can users edit a scheduled post after creation?"*

- **State + recommend:** "Can users edit a scheduled post after creation? Recommended: yes, they can change the title and time but not the audience. Right?"
- **Probe:** "What if the post is less than 24 hours from its scheduled time — does the restriction on time changes kick in?"
- **Capture:** "Confirmed: edits allowed until 24h before publish. Time changes blocked within that window. Unlocks the 'edit scheduled post' ticket."
- **Handoff to `to-spec`:** "Does this clear the next frontier ticket?" — yes, the date-validation Question is now unblocked.
