# Secure coding patterns

Patterns to apply during TDD and code review. The `references/security-checklist.md` covers things to **avoid**; this covers what to **do**. Grounded in the OWASP Cheat Sheet Series — see `references/asvs-mapping.md` (in the `threat-model` skill) for the STRIDE → ASVS → requirement derivation chain.

## Input validation
- Validate all input at the moment it crosses a trust boundary.
- Use **allowlists**, not blocklists.
- Sanitize for the specific sink (HTML, SQL, shell, URL, file path).
- Allow-list validation is necessary but not sufficient against injection — combine with parameterized queries / safe APIs.

## Authentication
- Server-side auth checks on every protected endpoint.
- Session tokens: cryptographically random (CSPRNG, ≥64 bits entropy), expiring, scoped to the session, regenerated after login.
- Never trust client-side auth state.
- Generic error messages to prevent user enumeration during auth failures.

## Authorization
- Per-resource (object-level) checks, not just per-endpoint.
- Default-deny: require explicit allow, don't rely on omission.
- Validate permissions on every request server-side (never client-side).

## Secret management
- Never hardcode secrets in source.
- Use environment variables or a secret manager.
- Rotate keys; scope tokens to minimum privilege.

## Cryptographic primitives
- Use vetted libraries, never hand-rolled crypto.
- Passwords: bcrypt, scrypt, or argon2 — never MD5/SHA-1.
- Random tokens: CSPRNG, never `Math.random()`.
- TLS 1.2+ everywhere; HSTS on public endpoints.

## Error handling
- Generic error messages to users.
- Detailed errors only in server-side logs.
- Never expose stack traces or internal paths to clients.

## Resource management
- Bound input sizes (length limits, pagination limits).
- Timeouts on all external calls.
- Rate limiting on user-facing endpoints.
