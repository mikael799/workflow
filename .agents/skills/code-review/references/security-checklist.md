# Security checklist
Read as a rubric for the Standards sub-agent. Each item is a heuristic, not a hard rule; skip tooling-enforced checks (linters, SAST, dependency scanners), and let documented repo standards override.

## Input handling
- User-supplied input reaches SQL, shell, or template rendering without parameterization — potential injection.
- User-supplied input flows into file paths without validation — potential path traversal.
- User-supplied input is reflected into HTML without escaping — potential XSS.
- User-supplied data controls deserialization — potential deserialization attacks.

## Authentication & authorization
- Auth is missing or bypassed on endpoints that mutate or read sensitive state.
- Auth checks are done in the client, not the server.
- Authorization is per-resource but not checked per-request — IDOR.
- Passwords or secrets are used as API keys.

## Secrets & credentials
- Secrets, credentials, or keys are hardcoded in source or config files.
- Secrets are logged, printed, or returned in responses.
- Encryption keys are stored alongside the data they encrypt.

## Cryptography
- Custom crypto or hand-rolled hashing — use a vetted library.
- MD5 or SHA-1 used for security-sensitive hashing — upgrade to SHA-256+ or bcrypt/argon2.
- TLS/SSL is disabled or bypassed in config or test code.
- Random tokens generated with `Math.random()` instead of a CSPRNG.

## Error handling
- Stack traces or internal errors leak to the client.
- Verbose error messages confirm or deny existence of resources — user enumeration.
- Errors silently swallow exceptions that should fail loudly.

## External calls
- Server-side requests accept untrusted URLs — potential SSRF.
- XML parsing doesn't disable external entity resolution — potential XXE.
- Redirects accept untrusted destinations — potential open redirect.

## Dependencies
- Known-vulnerable packages in the diff or newly added deps — flag for scanner review.
- Unused dependencies that expand the attack surface — remove.
