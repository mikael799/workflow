---
name: threat-model
description: Identify trust boundaries, enumerate STRIDE threats over web data-flow diagrams, score risks via a lightweight Impact × Exploitability matrix, and translate top threats into security Gherkin scenarios grounded in OWASP ASVS.
when_to_use: Threat model a feature for security risks
---

**Shift security left**: identify threats at the design phase, before code exists — catching design-level flaws (trust-boundary mistakes, not missing unit tests) that unit tests cannot.

## When to activate

- Called by `/discovery` — "What are the attack surfaces?"
- Called by `/bdd` — "What security scenarios does the Gherkin need?"
- Called by `/code-review` — "Does this diff introduce a new trust boundary?"
- User invokes directly ("threat-model this", "add security requirements").

## Process

Follow OWASP's four-question framework: (1) **What are we working on?** (decompose) → (2) **What can go wrong?** (threats) → (3) **What are we going to do about it?** (score + respond) → (4) **Did we do a good enough job?** (trace to requirements).

### 1. Decompose into a web DFD (trust boundaries, entry points, privilege levels)

**Done when:** assets, trust boundaries, entry points, and privilege boundaries are documented in `docs/security/<feature>-threat-model.md`.
Read `CONTEXT.md` and the spec at `docs/specs/<feature>.md`. Build a Data Flow Diagram decomposing the web app:

- **Trust boundaries** — where untrusted data crosses into trusted code (HTTP input, file upload, external API, deserialization, message queues).
- **Entry points** — every HTTP route, API endpoint, webhook, public file.
- **Trust levels** — anonymous, authenticated user, internal service, admin, system.
- **Privilege boundaries** — where authority changes (user → service, low-priv → high-priv).

> See `references/stride.md` for DFD symbols and the STRIDE → security-property mapping.

### 2. Enumerate threats (STRIDE)

**Done when:** every trust boundary / entry point has been run through each STRIDE category.
For each trust boundary, work through each STRIDE category (see `references/stride.md`). Each category maps to a security property:

| STRIDE | Security property | Primary OWASP ASVS chapter |
|--------|-------------------|---------------------------|
| Spoofing | Authenticity | V6 Authentication |
| Tampering | Integrity | V1 Encoding & Sanitization |
| Repudiation | Non-repudiation | V16 Logging & Error Handling |
| Information Disclosure | Confidentiality | V14 Data Protection |
| Denial of Service | Availability | V13 Configuration |
| Elevation of Privilege | Authorization | V8 Authorization |

### 3. Score risks (Impact × Exploitability)

**Done when:** every threat has an Impact (1–3), Exploitability (1–3), Risk score, and severity band recorded.
For each threat, score Impact and Exploitability against the web-anchored scales (see `references/risk-rating.md`), multiply for the risk score, and map to a severity band.

| Score (I×E) | Severity |
|-------------|----------|
| 9 | Critical |
| 6 | High |
| 3–4 | Medium |
| 1–2 | Low |

### 4. Choose a response (Mitigate / Eliminate / Transfer / Accept)

**Done when:** top-tier threats have a chosen response recorded.
For each top-tier threat, select one of four responses (see `references/risk-rating.md`):

- **Mitigate** — reduce likelihood or impact (add a control).
- **Eliminate** — remove the feature or component that enables it.
- **Transfer** — shift responsibility (e.g. to a WAF, managed service, or 3rd party).
- **Accept** — document the residual risk and live with it.

### 5. Produce security requirements (ASVS → Gherkin)

**Done when:** high-risk threats are translated into Gherkin scenarios and added to the feature file.
Translate high-risk threats into **security Gherkin scenarios** via the ASVS bridge (see `references/asvs-mapping.md`):

```gherkin
Scenario: a logged-in user cannot view another user's todo list
  Given Alice is logged in
  And Bob has a todo list
  When Alice requests Bob's todo list
  Then Alice should see a 403 Forbidden
```

The derivation chain is: **STRIDE threat → ASVS "Verify that…" requirement → Gherkin `Scenario`**. The ASVS chapter (V6 Auth, V8 Authorization, etc.) grounds the `Then` assertion; the OWASP WSTG provides the testable procedure. These become TDD test cases — security is tested the same way as functionality.

### 6. Update CONTEXT.md

**Done when:** security-specific terms (e.g. "TrustBoundary", "AuthenticationContext") are added to the glossary in `CONTEXT.md`.
Call `/domain-modeling` to add any security-specific terms that crystallize.

## Worked example

User: "I'm building the todo-api feature. Threat-model it."

- **What are we working on?** `DELETE /api/todos/{id}` — HTTP input crosses the trust boundary into `TodoService`. Assets: todo lists, auth tokens.
- **What can go wrong?** Elevation of Privilege — per-object auth check missing on delete → IDOR (CWE-639).
- **What will we do?** Risk = Impact 2 (data loss to another user) × Exploitability 3 (anyone, no interaction) → 6 / High. Response: **Mitigate** (add server-side per-resource authorization check).
- **Did we do a good enough job?** ASVS V8.2.2 → "unauthorized user cannot delete another user's todo" → Gherkin scenario. `tdd` writes a failing 403 test, then implements the guard.
- **Code review**: the security heuristics in `../code-review/references/security-checklist.md` and secure-coding patterns in `../code-review/references/secure-coding.md` cover the same auth + input-handling surface.
