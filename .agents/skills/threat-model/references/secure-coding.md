# Secure coding patterns

Patterns to apply during TDD and code review. The `code-review/references/security-checklist.md` covers things to **avoid**; this covers what to **do**.

## Input validation
- Validate all input at the moment it crosses a trust boundary.
- Use **allowlists**, not blocklists.
- Sanitize for the specific sink (HTML, SQL, shell, URL, file path).

## Authentication
- Server-side auth checks on every protected endpoint.
- Session tokens: cryptographically random, expiring, scoped to the session.
- Never trust client-side auth state.

## Authorization
- Per-resource checks, not just per-endpoint.
- Default-deny: require explicit allow, don't rely on omission.

## Secret management
- Never hardcode secrets in source.
- Use environment variables or a secret manager.
- Rotate keys; scope tokens to minimum privilege.

## Cryptographic primitives
- Use vetted libraries, never hand-rolled crypto.
- Passwords: bcrypt, scrypt, or argon2 — never MD5/SHA-1.
- Random tokens: CSPRNG, never `Math.random()`.

## Error handling
- Generic error messages to users.
- Detailed errors only in server-side logs.
- Never expose stack traces or internal paths to clients.

## Resource management
- Bound input sizes (length limits, pagination limits).
- Timeouts on all external calls.
- Rate limiting on user-facing endpoints.
