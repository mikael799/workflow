---
name: grilling
description: Resolve a discovery ticket through iterative, Socratic Q&A — state the question + recommended answer, probe for edge cases, iterate until the user confirms or corrects. Called by /discovery for Rule/Example/Question tickets.
when_to_use: Resolve a discovery ticket, drill into a question through targeted Q&A
---

Grilling resolves a **Rule**, **Example**, or **Question** ticket through Socratic questioning. For each ticket: state a sharp question + a recommended answer, probe for edge cases, and iterate with the user until the answer is confirmed or corrected. No guessing — unknowns surface to the user.

## When to activate

- `/discovery` resolves a ticket from the discovery map.
- The user says "drill into this" or "resolve this question."
- You need to pin down a domain concept through targeted Q&A, not a free-form interview.

For facts outside the codebase, fire `/research` instead.

## Process

### 1. State the question + recommended answer

Frame it so the user can confirm in one word or correct in one sentence:

> "Question: {sharp question} Recommended: {answer}. Correct, or did I miss something?"

### 2. Probe edge cases

Ask targeted follow-ups that test the answer's limits. **Batch** related probes into one message rather than going one-by-one:

- "What about [edge case]?"
- "Is that always true, or only when [condition]?"
- "Could [edge case] flip this?"

### 3. Iterate until resolved

Keep probing and refining based on the user's responses. Each round digs deeper into a boundary — never re-asks the same question. When the answer stabilizes, move to capture.

### 4. Capture the resolution

Write the confirmed or corrected answer as a one-liner in the map's **Decisions-so-far**, and check: *does this unblock the next frontier ticket?*

## Keep it tight

- **Unknown → Research ticket**: if you can't answer from the codebase, flag it and create a Research (AFK) ticket.
- **Scoped**: stay inside the destination in the discovery map. New questions graduate from fog into fresh tickets.
- **Re-use**: reference the question already stated in step 1.
- **Batch when related**: when multiple frontier tickets probe the same domain area, present them together to save round-trips.

## Worked example

Ticket: *"Can users edit a scheduled post after creation?"*

- **State + recommend:** "Can users edit a scheduled post after creation? Recommended: yes, they can change the title and time but not the audience. Right?"
- **Probe:** "What if the post is less than 24 hours from its scheduled time — does the restriction on time changes kick in?"
- **Iterate:** User says they can also reschedule if >48h out. "So the rule is: edits allowed until 24h before publish, time changes blocked within 24h? Confirm?"
- **Capture:** "Confirmed: edits allowed until 24h before publish. Unlocks the 'edit scheduled post' ticket."
- **Handoff:** "Does this clear the next frontier ticket?" — yes, the date-validation Question is now unblocked.
