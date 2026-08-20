---
name: threat-model
description: Apply threat modeling to a feature — identify trust boundaries, enumerate threats via STRIDE, score risks via DREAD, and produce security requirements as Gherkin scenarios. Called by /to-spec, /bdd, or /code-review when security is in scope.
when_to_use: Threat model a feature, identify security threats, add security Gherkin scenarios, review trust boundaries, security risk assessment
---

**Shift security left**: identify threats at the design phase, not the code-review phase. Most production security bugs are design-level (flawed trust boundaries), not code-level.

## When to activate

- Called by `/to-spec` during discovery — "What are the attack surfaces?"
- Called by `/bdd` — "What security scenarios does the Gherkin need?"
- Called by `/code-review` — "Does this diff introduce a new trust boundary?"
- User says "threat-model this" or "add security requirements."

## Process

### 1. Identify assets and trust boundaries

Read `CONTEXT.md` and the spec at `docs/specs/<feature>.md`. Ask:

- **Assets**: what needs protecting? (user data, payment info, admin access)
- **Trust boundaries**: where does untrusted data cross into trusted code? (HTTP input, file upload, external API calls, deserialization)

Document boundaries in `docs/security/<feature>-threat-model.md`.

### 2. Enumerate threats (STRIDE)

For each trust boundary, apply the STRIDE framework (see `references/stride.md`):

- **Spoofing** — identity: can anyone impersonate a user/service?
- **Tampering** — data: can untrusted input alter system state?
- **Repudiation** — non-attribution: can a user deny their actions?
- **Information Disclosure** — exposure: can unauthorized parties see protected data?
- **Denial of Service** — availability: can input exhaust resources?
- **Elevation of Privilege** — escalation: can a user gain unauthorized access?

### 3. Score risks (DREAD)

For each threat, score 1–3 on: Damage, Reproducibility, Exploitability, Affected users, Discoverability. Risk = product of all five (see `references/dread.md`). Document top risks in the threat model.

### 4. Produce security requirements

Translate high-risk threats into **Gherkin scenarios**:

```gherkin
Scenario: unauthorized user cannot access another user's todo
  Given I am logged in as user "alice"
  And user "bob" has a todo list
  When I request bob's todo list
  Then I see a 403 Forbidden
```

Add these to the feature file. They become TDD test cases — security is tested the same way as functionality.

### 5. Update CONTEXT.md

Call `/domain-modeling` to add any security-specific terms that crystallize (e.g., "TrustBoundary", "AuthenticationContext") to the glossary.

## Worked example

User: "I'm building the todo-api feature. Threat-model it."

- **Assets**: todo lists, user auth tokens.
- **Trust boundary**: HTTP API input → internal TodoService.
- **STRIDE**: Tampering — unvalidated input reaches the service; Elevation of Privilege — no auth check on delete.
- **DREAD**: Tampering = 2×1×3×3×2 = 36 (high — input is untrusted, easy to send). Privesc = 3×1×3×3×2 = 54 (critical).
- **Gherkin**: Added "unauthorized user cannot delete another user's todo" scenario.
- **TDD**: `tdd` writes a failing test for 403 on unauthorized delete, then implements the auth guard.
- **Code review**: The security checklist in `code-review/references/security-checklist.md` covers the same input-handling and auth patterns.
