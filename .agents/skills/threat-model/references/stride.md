# STRIDE — web threat checklist

A threat-modeling mnemonic from Microsoft. For each trust boundary, ask: **what can go wrong?** Each category maps to a security property (see SKILL.md). Work through all six per boundary.

## Contents

1. [The six categories](#the-six-categories)
   - [Spoofing (Authenticity)](#spoofing-authenticity)
   - [Tampering (Integrity)](#tampering-integrity)
   - [Repudiation (Non-repudiation)](#repudiation-non-repudiation)
   - [Information Disclosure (Confidentiality)](#information-disclosure-confidentiality)
   - [Denial of Service (Availability)](#denial-of-service-availability)
   - [Elevation of Privilege (Authorization)](#elevation-of-privilege-authorization)

## The six categories

### Spoofing (Authenticity)

- **What**: identity — can anyone impersonate a user or service?
- **Check**: authentication mechanisms, session management, token handling, MFA.
- **Web example**: API token passed in URL → stealable via server logs / Referer header.
- **CWE**: CWE-287 (Improper Authentication), CWE-290 (Auth Bypass by Spoofing), CWE-384 (Session Fixation), CWE-798 (Hard-coded Credentials).
- **ASVS**: V6 Authentication; V7 Session Management.

### Tampering (Integrity)

- **What**: data — can untrusted input alter system state or stored data?
- **Check**: input validation (allowlists), integrity checks (MAC/signatures), per-request authorization.
- **Web example**: unsanitized form field → SQL injection via string-concatenated query; unsigned cookie tampering.
- **CWE**: CWE-89 (SQL Injection), CWE-79 (XSS), CWE-311 (Missing Cryptographic Integrity), CWE-602 (Client-Side Enforcement).
- **ASVS**: V1 Encoding & Sanitization; V14 Data Protection.

### Repudiation (Non-repudiation)

- **What**: non-attribution — can a user deny their actions?
- **Check**: audit logging of security-relevant events (who, what, when, from where).
- **Web example**: no audit trail on a payment or permission grant → user claims "I never did that."
- **CWE**: CWE-650 (trust boundary violation), CWE-778 (insufficient logging).
- **ASVS**: V16 Logging & Error Handling.

### Information Disclosure (Confidentiality)

- **What**: data exposure — can unauthorized parties see protected data?
- **Check**: data encryption (at rest / in transit), access controls, generic errors, no stack traces to clients.
- **Web example**: stack trace in error response → internal paths leaked; debug endpoint exposes PII.
- **CWE**: CWE-200/CWE-201 (Information Exposure), CWE-209 (Error Message w/ Sensitive Info), CWE-532 (Sensitive Info in Log).
- **ASVS**: V14 Data Protection; V12 Secure Communication; V16 Logging.

### Denial of Service (Availability)

- **What**: availability — can input exhaust resources or crash the service?
- **Check**: rate limiting, resource limits (input length, pagination caps), timeouts, bounded queues, circuit breakers.
- **Web example**: unbounded JSON body → memory exhaustion; unbounded `offset` → DB slowdown.
- **CWE**: CWE-400 (Uncontrolled Resource Consumption), CWE-770 (No Resource Limits).
- **ASVS**: V13 Configuration; V14 Data Protection.

### Elevation of Privilege (Authorization)

- **What**: escalation — can a user gain unauthorized access or perform actions they shouldn't?
- **Check**: per-resource (object-level) authorization on every request, default-deny, server-side enforcement.
- **Web example**: `DELETE /api/todos/{id}` checks authentication but not ownership → IDOR (CWE-639).
- **CWE**: CWE-862 (Missing Authorization), CWE-863 (Incorrect Authorization), CWE-639 (IDOR), CWE-269 (Improper Privilege Management).
- **ASVS**: V8 Authorization.
