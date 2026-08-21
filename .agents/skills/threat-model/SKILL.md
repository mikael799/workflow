---
name: threat-model
description: Identify trust boundaries, enumerate threats via STRIDE, score risks via DREAD, and produce security requirements as Gherkin scenarios.
when_to_use: Threat model a feature for security risks
---

**Shift security left**: identify threats at the design phase. Most production security bugs are design-level (flawed trust boundaries).

## When to activate

- Called by `/to-spec` — "What are the attack surfaces?"
- Called by `/bdd` — "What security scenarios does the Gherkin need?"
- Called by `/code-review` — "Does this diff introduce a new trust boundary?"
- User invokes directly ("threat-model this", "add security requirements").

## Process

### 1. Identify assets and trust boundaries

**Done when:** assets and trust boundaries are documented in `docs/security/<feature>-threat-model.md`.
Read `CONTEXT.md` and the spec at `docs/specs/<feature>.md`. Ask:

- **Assets**: what needs protecting? (user data, payment info, admin access)
- **Trust boundaries**: where does untrusted data cross into trusted code? (HTTP input, file upload, external API calls, deserialization)

Document boundaries in `docs/security/<feature>-threat-model.md`.

### 2. Enumerate threats (STRIDE)

**Done when:** every trust boundary has been run through each STRIDE category.
For each trust boundary, work through each STRIDE category (see `references/stride.md`).

### 3. Score risks (DREAD)

**Done when:** every threat is scored via DREAD; top risks recorded in the threat model.
For each threat, score 1–3 on Damage, Reproducibility, Exploitability, Affected users, and Discoverability (see `references/dread.md`). Risk = product of all five.

### 4. Produce security requirements

**Done when:** high-risk threats are translated into Gherkin scenarios and added to the feature file.
Translate high-risk threats into **Gherkin scenarios**:

```gherkin
Scenario: a logged-in user cannot view another user's todo list
  Given Alice is logged in
  And Bob has a todo list
  When Alice requests Bob's todo list
  Then Alice should see a 403 Forbidden
```

These become TDD test cases — security is tested the same way as functionality.

### 5. Update CONTEXT.md

**Done when:** security-specific terms (e.g. "TrustBoundary", "AuthenticationContext") are added to the glossary in `CONTEXT.md`.
Call `/domain-modeling` to add any security-specific terms that crystallize.

## Worked example

User: "I'm building the todo-api feature. Threat-model it."

- **Assets**: todo lists, user auth tokens.
- **Trust boundary**: HTTP API input → internal TodoService.
- **STRIDE**: Tampering — unvalidated input reaches the service; Elevation of Privilege — no auth check on delete.
- **DREAD**: Tampering = 2×1×3×3×2 = 36 (high — input is untrusted, easy to send). Privesc = 3×1×3×3×2 = 54 (critical).
- **Gherkin**: Added "unauthorized user cannot delete another user's todo" scenario.
- **TDD**: `tdd` writes a failing test for 403 on unauthorized delete, then implements the auth guard.
- **Code review**: The security checklist in `code-review/references/security-checklist.md` covers the same input-handling and auth patterns.
