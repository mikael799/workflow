---
name: post-mortem
description: Blameless post-mortem of an incident or failed outcome — timeline, root cause, and actionable remediation.
when_to_use: Investigate an incident or a bug that escaped code review, analyze a failed acceptance run or missed deadline, conduct root-cause analysis
disable-model-invocation: true
argument-hint: What happened? (incident name, PR, deployment, or failure to investigate)
---

**Blameless by design.** A post-mortem fixes the system, not the person. Start from facts and ask "where did our defenses fail?" rather than "who messed up?"

## When to activate

- The user says "post-mortem on X" (an incident, a slipped bug, a failed `/acceptance` run, a missed deadline).
- A bug escaped `/code-review` and reached production or a PR reviewer flagged a recurring failure.
- A deployment, PR, or spec failed in an unexpected way and the team needs to learn from it.
- You have a timeline, git log, and any available logs/spec to reconstruct what happened.

## Process

### 1. Scope the incident

`$ARGUMENTS` identifies what happened: an incident name, a PR or commit, a deployment, or a failure you investigated. Establish:

- **What** the incident was (the symptom, in one line).
- **When** it was introduced and when it was detected (blast radius: how long it was live, who/what was affected).
- **What's already known** — skim `docs/specs/`, `docs/adr/`, the git log around the time window, and any relevant PR / issue / log files. Do _not_ deep-dive; you can pull details during the timeline step.

**Done when:** a one-sentence symptom, a blast-radius window, and a short list of sources to read.

### 2. Reconstruct the timeline

Build a chronological, fact-only sequence from introduction to detection. Each entry: a timestamp + a concrete action or event. Attribute nothing to actors; treat gaps as gaps, not as motives:

- Commit SHAs, deployments, PR merges.
- When the failure was first detected (alert, test failure, user report).
- When mitigation landed.

If the timeline is incomplete, note the gap rather than filling it with speculation.

**Done when:** a chronological fact list (timestamp + event), with any gaps flagged.

### 3. Root-cause (Five Whys)

Starting from the symptom, ask "why?" repeatedly until you reach a **process, system, or policy** root cause — not a person. Typically 3–5 layers.

- **Stop test:** if the answer is a person's mistake or a code typo, ask "why?" one more time. The real root cause is the missing control, test, review, or process that let the mistake propagate.
- **Document each layer** as a Q→A pair: "Why did X happen? → Because Y."
- If the incident is clearly multi-causal, or you can't reach a systemic cause within 5 whys, move to the barrier check — Five Whys traces one causal chain and misses contributing factors; barrier analysis enumerates all intervention points (see `references/barrier-analysis.md`).

**Done when:** a 3–5 layer Q→A chain ending on a process/system/policy cause.

### 4. Barrier check

"Where should a defense have caught this?" Trace the hazard path and identify which protective barrier failed, was bypassed, or was absent. Reference `references/barrier-analysis.md` for barrier categories and the Swiss-cheese framing.

- For each stage of the timeline, list the barrier that *should* have caught it and what happened to it.
- A barrier can be: present and functional / partially failed / bypassed / absent.
- This compensates for Five Whys' single-chain weakness — it surfaces contributing factors and missing defenses alongside the root cause.

**Done when:** each timeline stage mapped to a barrier and its state.

### 5. Blameless findings

Separate individual actions from process/system gaps. Frame every finding as a system property that can be fixed:

- **Process/control gaps** — the root-cause fix (e.g., "no test covered this edge case").
- **Barrier failures** — the defense that didn't hold (e.g., "code-review checklist didn't list this pattern").
- **Latent conditions** — environmental or contextual factors (e.g., time pressure, unclear spec).

**Done when:** every finding stated as a fixable system property, not a person.

### 6. Write the report

Fill `references/post-mortem-template.md` and save to `docs/post-mortems/<slug>.md` (following the existing `docs/research/`, `docs/adr/`, `docs/qa/` convention). The report ends with **action items** — each with an owner and a `/to-spec` ticket reference so remediation loops back into the discovery → spec → Gherkin pipeline.

If an action item touches architecture or is hard to reverse, offer it as an ADR via `/domain-modeling`.

**Done when:** report saved to `docs/post-mortems/<slug>.md` with owned action items (each with a `/to-spec` reference).

## Worked example

Input: `/post-mortem auth token leak in the checkout service — PR #842, deployed yesterday`

- **Scope:** PR #842 merged a debug log that printed the full bearer token. Detected in CI by an e2e test that grep-matched the token. Live for 2 hours.
- **Timeline:** `18:32` commit; `18:45` merged; `19:03` deployed; `20:11` alert from CI e2e; `20:18` rollback.
- **5 Whys:** "Why was the token in logs?" → "Debug `console.log` left in." → "Why was it merged?" → "No log-scrubbing check in CI." → "Why no check?" → "The code-review checklist doesn't mention secrets in logs, and no secret-scanner step exists."
- **Barrier check:** the merge gate should have caught this — the pre-commit secret scanner is missing (absent barrier); code review should have caught it (bypassed — no checklist item).
- **Findings (blameless):** missing secret-scanner in CI; code-review checklist has no logging/secrets item; no staging-only log level flag.
- **Action items:** add `gitleaks` to CI (`/to-spec #845`); add "no secrets in logs" to review-checklist (`/to-spec #846`); flag `CONTEXT.md` to track logging conventions.
