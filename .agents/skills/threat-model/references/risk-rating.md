# Risk rating (web-focused)

**Risk = Impact × Exploitability**, each scored 1–3 against the web-anchored scales below. The product maps directly to a severity band. For broader contexts (weightable factors, business impact), see the OWASP Risk Rating Methodology and Threat Severity Chart — documented in `docs/research/threat-modeling-for-web-development.md`.

## Contents

1. [Impact (1–3)](#impact-1--3)
2. [Exploitability (1–3)](#exploitability-1--3)
3. [Severity bands](#severity-bands)
4. [Response set](#response-set-mitigate--eliminate--transfer--accept)
5. [Worked example](#worked-example)

## Impact

How bad is the consequence to the app or its users?

| Score | Meaning | Web examples |
|-------|---------|--------------|
| **1 — Low** | Cosmetic; only public info | theme glitch, public page defacement |
| **2 — Medium** | User data or session affected, limited | read another user's non-sensitive data, tamper a form value in flight |
| **3 — High** | Account/session compromise; sensitive data; RCE-in-context | XSS token theft, CSRF on a state-changing request, unauthorized account action, full account takeover, PII/finance exposure, SSRF to IAM creds |

## Exploitability

How easy is it for an attacker to trigger?

| Score | Meaning | Web examples |
|-------|---------|--------------|
| **1 — Low** | Needs a chain or a privileged position | requires a separate vulnerability first, or an authenticated/admin-only entry point |
| **2 — Medium** | Needs user interaction or a rare condition | reflected XSS needs a click, or a non-default config |
| **3 — High** | Any unauthenticated user, network-reachable | stored XSS auto-executes, broken access control on a public endpoint, injection on an unauthenticated form, SSRF to IMDS |

## Severity bands

| Score (I×E) | Severity |
|-------------|----------|
| 9 | Critical |
| 6 | High |
| 3–4 | Medium |
| 1–2 | Low |

## Response set

For each top-tier (High/Critical) threat, select one response:

- **Mitigate** — reduce likelihood or impact (add a control). The common choice; ties to ASVS in `references/asvs-mapping.md`.
- **Eliminate** — remove the feature or component that enables it (e.g. disable file upload entirely).
- **Transfer** — shift responsibility (e.g. to a WAF, managed service, IdP, or third party).
- **Accept** — document the residual risk and live with it (rare; requires explicit sign-off).

## Worked example

Unauthorized cross-user `DELETE` (no per-object auth check on a public endpoint): Impact **2** (data loss to another user), Exploitability **3** (anyone, no interaction) → **6 / High**. Response: **Mitigate** — add server-side per-resource authorization (ASVS V8.2.2).
