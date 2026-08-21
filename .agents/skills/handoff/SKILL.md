---
name: handoff
description: Compacts the current conversation into a handoff document for a fresh agent to continue work. Use when ending a session and another agent or a future session needs to pick up where this one left off.
when_to_use: Use when ending a session, handing off to another agent, or saving context for a future session. Triggers: "hand off", "write a handoff doc", "summarise this session for the next agent", "what did we do so far"
argument-hint: What will the next session focus on?
disable-model-invocation: true
---

**Handoffs are context bridges**, not full transcripts. A fresh agent has no memory of this session, so the handoff document must give it just enough: what was decided, what is left in-flight, where the work lives, and which skills to reach for next. Do not dump the conversation — distill it.

This skill is **user-invocable only** (`disable-model-invocation: true`); summon it explicitly with `/handoff` when you want a handoff document.

## When to activate

- You are ending a session and another agent (or a future session) must continue the work.
- The user says "write a handoff doc" or "summarise this for the next agent."
- `$ARGUMENTS` is provided — treat it as the next session's focus and tailor the summary to it. If no argument is given, assume the next session will continue the **current** work stream.

## Process

Follow this checklist. Tick each item before moving on.

### 1. Resolve the handoff target

- Where does the next session live? Same repo + branch, or a fresh checkout?
- What is its primary focus? Read `$ARGUMENTS` — if present, the next session is scoped to that description. Tailor the summary, suggested skills, and outstanding work to it. If absent, scope to the current conversation.

### 2. Summarise the conversation

One to two paragraphs covering:

- **Goal:** what this session set out to do.
- **Decisions:** key choices made (reference specs/ADRs rather than restating them).
- **Work completed:** concrete accomplishments (files touched, specs written, tests passing).
- **Work left in-flight:** what the next agent picks up.

### 3. Capture the current state

Record enough mechanical state for the next agent to orient without guessing:

- Active git branch (or "uncommitted working tree").
- The most recent command run and its result.
- Outstanding todos or in-progress items.

### 4. List suggested skills

Named, ordered by priority — the skills the next agent should invoke and why:

1. `/<skill-name>` — *why first*
2. `/<skill-name>` — *why next*

Only include skills relevant to the handoff focus. If no skill applies, omit the section.

### 5. Reference existing artifacts

Point at work already captured in the repo — **link, don't duplicate**:

| Artifact | Path |
|----------|------|
| Spec | `docs/specs/<feature>.md` |
| Gherkin | `docs/gherkin/<feature>.feature` |
| QA spec | `docs/qa/<feature>.md` |
| Research | `docs/research/<slug>-findings.md` |
| ADR | `docs/adr/<decision>-adr.md` |
| Branch / PR | `<git URL>` |
| Commits | `git log <branch> --oneline` |

If an artifact doesn't exist for this session, leave the row out — don't invent placeholders.

### 6. Redact sensitive information

Scan the summary for:

- API keys, tokens, passwords, secrets.
- Personally identifiable information (email addresses, phone numbers, user data).
- Internal hostnames, URLs, or infrastructure details not relevant to the next agent.

Redact in place or note that a secret was used and how the next session will obtain it (env var, keyring, `.env.local`).

### 7. Write and save

Fill the template at `references/handoff-template.md` and write the document to the **OS temp directory** — never the workspace:

- **macOS / Linux:** `$TMPDIR/commandcode-handoffs/<topic>.md` (falls back to `/tmp/commandcode-handoffs/<topic>.md`)
- **Windows:** `%TEMP%\commandcode-handoffs\<topic>.md`

Report the path to the user in your final message.

## Worked example

Input: `/handoff continue implementing the todo-api feature from the auth-guard decision`

- **1. Target:** same branch `feature/auth-guard`; focus is todo-api after the auth-guard decision.
- **2. Summary:** "Session resolved the auth-guard Question ticket via grilling — confirmed JWT-based auth with a 90-day expiry, enforced per-route. `docs/specs/auth-guard.md` is `ready-for-agent`. The `/implement` pipeline was started but paused waiting on the todo-api seam confirmation."
- **3. State:** branch `feature/auth-guard`; last command `npx tsc --noEmit` (passed, 0 errors); in-flight: confirm todo-api seams before TDD.
- **4. Suggested skills:** (1) `/implement` — picks up the ready-for-agent spec; (2) `/tdd` — writes failing tests at the confirmed seam; (3) `/code-review` — after green.
- **5. Artifacts:** `docs/specs/auth-guard.md`, `docs/qa/auth-guard.md`, `docs/gherkin/auth-guard.feature`, `docs/research/tdd-skill-for-agentic-coding.md`.
- **6. Secrets:** none encountered.
- **7. Saved:** `$TMPDIR/commandcode-handoffs/auth-guard-handoff.md`.
