# Deriving security requirements: STRIDE → ASVS → Gherkin

The derivation chain: **STRIDE threat → ASVS "Verify that…" requirement → Gherkin scenario**.

## The chain

1. **STRIDE threat** — identified at a trust boundary (e.g. Elevation of Privilege on `DELETE /api/todos/{id}`).
2. **ASVS requirement** — the OWASP Application Security Verification Standard expresses the mitigation as a `Verify that …` statement at a verification level (L1/L2/L3).
3. **Gherkin scenario** — the `Then` assertion comes from the ASVS requirement; the adversarial `When` comes from the threat; the `Given` comes from the trust-boundary context.

## ASVS chapter map (v5.0.0)

Use this to pick the requirement that grounds your `Then` assertion.

| Threat / STRIDE | ASVS chapter | Relevant requirements (examples) |
|-----------------|-------------|-----------------------------------|
| Spoofing (authn) | V6 Authentication | 6.2.1 MFA enforced for privileged accounts; 6.2.2 generic failure messages (anti-enumeration); 6.3.1 brute-force / credential-stuffing protection |
| Session fix/hijack | V7 Session Management | 7.2.1 session ID regeneration after login; 7.2.3 Secure/HttpOnly/SameSite; 7.3.1 session timeout; 7.3.2 server-side invalidation |
| IDOR / broken access control | V8 Authorization | 8.2.1 function-level authz; 8.2.2 object-level authz; 8.2.3 enforce in trusted service layer |
| Injection (SQL/LDAP/XSS) | V1 Encoding & Sanitization | 1.5.1 auto-escaping output encoding; 1.5.2 parameterized queries; 1.5.3 allowlist validation |
| Insecure deserialization | V1 (general) / V14 | 14.4.1 reject unsigned data; prefer pure-data formats (JSON/XML) |
| SSRF | V13 / V5 | 13.x network-layer controls; V5.2 input allow-listing |
| Crypto failures | V11 Cryptography | 11.2.1 AES-256; 11.4.1 no custom crypto; 11.5.1 key rotation |
| TLS / transport | V12 Secure Communication | 12.3.1 TLS 1.2+; 12.3.2 HSTS |
| Secrets in source | V2 / V3 | 2.1.1 no credentials in code; 3.x secure configuration |
| Error info leaks | V16 Logging & Error Handling | 16.1.1 generic errors to client; 16.2.1 structured server-side logs; 16.3.1 no stack traces to users |

Each requirement identifier is stable across ASVS v5.x (e.g. `v5.0.0-8.2.2`). See the [ASVS v5.0.0 README](https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/README.md) for the full chapter list.

## Worked derivation

**Threat:** Elevation of Privilege — `DELETE /api/todos/{id}` has no per-object authorization check. IDOR (CWE-639).

- **ASVS V8.2.2** (object-level authorization): *"Verify that the application enforces object-level authorization on every request for the specific object being accessed."*
  - _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x17-V8-Authorization.md_

- **Gherkin:**
  ```gherkin
  Scenario: unauthorized user cannot delete another user's todo
    Given Alice is logged in
    And Bob has a todo list with item 42
    When Alice sends DELETE /api/todos/42
    Then Alice should see 403 Forbidden
    And Bob's todo item 42 is unchanged
  ```

- **TDD** (`tdd` skill): red — write the failing 403 test; green — implement the per-resource auth guard.
- **WSTG traceability:** [WSTG-ATHZ-05 Authorization Testing — IDOR](https://owasp.org/www-project-web-security-testing-guide/stable/4-Web_Application_Security_Testing/05-Authorization_Testing/05-Testing_for_IDOR) provides the manual/automated test procedure that validates the ASVS requirement.
