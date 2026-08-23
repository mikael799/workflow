---
name: code-review
description: "Review a PR or branch diff along two axes as parallel background sub-agents: Standards (repo conventions + smell baseline + checklist) vs Spec (does the code match the originating issue/spec?)."
when_to_use: Review a PR diff, review code since a branch or commit, audit conventions and spec compliance
---

## When to activate

User wants a PR, branch diff, or code changes reviewed for quality and spec compliance. Supply a fixed point (commit, branch, tag, or `main`).

## Process

Two-axis review of the diff between `HEAD` and a fixed point the user supplies:

- **Standards**: does the code conform to the repo's documented standards, plus a baseline of smells + checklist items that apply even if the repo documents nothing?
- **Spec**: does the code match the originating issue / spec?

Both axes run as **parallel background sub-agents** so they don't pollute each other's context; this skill aggregates the findings.

### 1. Pin the fixed point
Whatever the user supplied (commit SHA, branch, tag, `main`, `HEAD~5`, etc.). If none given, ask. Capture `git diff <fixed-point>...HEAD` and `git log <fixed-point>..HEAD --oneline`. Confirm the ref resolves (`git rev-parse <fixed-point>`) and the diff is non-empty — fail here, not inside the sub-agents.

### 2. Identify the spec source
1. Issue references in commits (`#123`, `Closes #45`, GitLab `!67`) — resolve via the repo's issue-tracker convention if one exists.
2. A path the user passed as an argument.
3. A spec file under `docs/`, `specs/`, or `.scratch/` matching the branch/feature name.
4. If none found, ask. If there's genuinely no spec, skip the **Spec** sub-agent and report "no spec available".

### 3. Identify the standards sources
Anything in the repo documenting how to write code: `CODING_STANDARDS.md`, `CONTRIBUTING.md`, `.editorconfig`, lint configs (`eslint`/`prettier`/`ruff`), etc.

On top of repo standards, the Standards axis carries baselines (in `references/`, keeping this body short):

- `references/smell-baseline.md` — code smells.
- `references/review-checklist.md` — a categorized reviewer checklist.
- `references/security-checklist.md` — security heuristics to **avoid** (injection, auth bypass, secrets, crypto misuse, etc.).
- `references/secure-coding.md` — secure coding **patterns to follow** (validation, auth checks, secret management, error handling). Read alongside security-checklist.md.

Rules: **repo overrides** (a documented standard wins over a baseline); everything is a **heuristic, not a hard rule**; skip what tooling already enforces.

### 4. Spawn both sub-agents in parallel
**Standards sub-agent prompt**: the diff command + commit list; the standards-source files found; instructions to read all four reference files as the rubric; and:

> Report, per file/hunk where relevant: (a) documented-standard violations — cite the standard (file + rule); (b) baseline findings — name the category and quote the hunk. Flag **Complexity**, **Cleanup** (dead code, unused imports, stale TODO/FIXME, deprecated docs), and **Security** (injection, auth bypass, secrets, crypto misuse, missing secure patterns) explicitly. Breaches of documented standards are violations; baseline smells/checks are judgement calls. Skip tooling-enforced items (linters, SAST, dependency scanners). Under 400 words.

**Spec sub-agent prompt**: the diff command + commit list; the spec path/contents; and:

> Report: (a) spec requirements that are missing or partial; (b) behaviour in the diff that wasn't requested (scope creep); (c) requirements that look implemented but look wrong. Quote the spec line per finding. Under 400 words.

If the spec is missing, skip the Spec sub-agent.

### 5. Aggregate
Present the two reports under `## Standards` and `## Spec`, verbatim or lightly cleaned. **Don't merge or re-rank** — the axes are deliberately separate (see _Why two axes_). End with one line: findings per axis + the worst issue within each axis.

## Worked example

Input: "Review since main, branch feature/checkout-fixes."
- Pin `main` as the fixed point. `git diff main...HEAD` shows checkout flow changes.
- Standards finds: unused import in `checkout.py` (Cleanup).
- Spec finds: no issue/spec reference; skip Spec sub-agent, report "no spec available."
- Result: `## Standards` flags the cleanup; `## Spec` reports no spec; worst issue = unused import (Standards), no spec (Spec).

## Why two axes
A change can pass one and fail the other:

- Standards pass, Spec fail: correct conventions, wrong implementation.
- Spec pass, Standards fail: exactly what was asked, but breaks conventions.

Separate reporting stops one axis masking the other.
