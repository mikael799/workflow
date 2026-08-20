# STRIDE

A threat-modeling framework. For each trust boundary, ask: what can go wrong?

## Spoofing
- **What**: identity — can anyone impersonate a user or service?
- **Check**: authentication mechanisms, session management, token handling
- **Example**: API token in URL → stealable via server logs

## Tampering
- **What**: data — can untrusted input alter system state?
- **Check**: input validation, integrity checks, access controls
- **Example**: unsanitized input → SQL injection

## Repudiation
- **What**: non-attribution — can a user deny their actions?
- **Check**: audit logging, non-repudiation
- **Example**: no audit trail on sensitive operations

## Information Disclosure
- **What**: data exposure — can unauthorized parties see protected data?
- **Check**: data encryption, access controls, error messages
- **Example**: stack trace in error response → internal paths leaked

## Denial of Service
- **What**: availability — can input exhaust resources?
- **Check**: rate limiting, resource limits, timeouts, bounded input
- **Example**: unbounded input → memory exhaustion

## Elevation of Privilege
- **What**: escalation — can a user gain unauthorized access?
- **Check**: authorization checks on every protected action
- **Example**: missing admin check on delete endpoint
