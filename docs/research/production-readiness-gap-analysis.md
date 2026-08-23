# Production-Readiness Gaps in the Agentic Pipeline
*Gap analysis of the current AGENTS.md pipeline stages against production-readiness concerns. Covers deployment, runtime observability/SLOs, supply-chain security, and performance/load — four operational concerns not addressed by the design-time/quality pipeline (discovery → to-spec → bdd → implement {tdd, code-review, mutation, acceptance} → ci-cd).*

## Scope & sources

This report answers: what must the pipeline absorb to claim *production readiness*, given that the current stages excel at producing well-tested, secure-by-design code but do not cover release, runtime, or ecosystem-operational concerns.

Authoritative sources: Google SRE book; DevOps Research and Assessment (DORA); Martin Fowler's bliki; SLSA; OWASP; Web.dev; SRE Workbook. Full source list at the bottom.

---

## Pipeline gaps

### 1. Deployment pipeline (release, not just test)

- **Claim:** Production readiness requires a deployment pipeline — an automated, auditable path from commit to production traffic, with environment promotion (dev → staging → prod), release strategies (blue-green, canary), rollback on failure, and a deploy decision owned by the team, not improvised at release time.
  _Source: Google SRE book (deployment & release engineering); DORA capabilities ("deployment" as a core outcome)_
- **Claim:** Continuous delivery is the disciplining constraint: every change must be in a deployable state after every commit, so release is a business decision rather than an engineering scramble.
  _Source: Jez Humble & Dave Farley, "Continuous Delivery" (2010)_
- **Claim:** The current `/ci-cd` skill models only test layers (typecheck/lint/unit, Playwright e2e, Stryker mutation) and Dependabot + a PR code-review trigger. There is no deploy job, no environment promotion, no rollout strategy, no rollback, and no release decision gate.
  _Source: `docs/research/...` (ci-cd skill review, this analysis)_

**Pipeline additions:**
- Add a `deploy` skill (model-invoked or user-invoked) that produces the deployment pipeline alongside `/ci-cd`:
  - Define environments and promotion gates.
  - Implement a release strategy (canary or blue-green) appropriate to the SUT type (HTTP API → canary with traffic split; monolith → blue-green).
  - Add a rollback mechanism on failed health checks/SLO burn.
- Extend `/ci-cd`'s `test.yml` (or add `deploy.yml`) to gate promotion on: green test matrix + SLO adherence in lower envs + security attestation present.
- Add a one-line `ready-to-deploy: true` flag to specs so `/implement` knows whether the spec includes deployment intent (default: test-only).

**Research to do:** Martin Fowler "Blue/Green Deployment"; Fowler "Feature Toggle"; DORA's deployment frequency + change fail rate; Humble/Farley "Continuous Delivery" deployment pipeline chapter.

### 2. Runtime observability + SLOs

- **Claim:** Production readiness means the system is *observable* at the moment it fails in ways you did not anticipate: structured logs, metrics, and traces tied to explicit SLIs, with SLOs and an error budget that drive release/rollback decisions rather than hope.
  _Source: Google SRE book, "Monitoring Distributed Systems" (the four golden signals) and "SLIs and SLOs"_
- **Claim:** The four golden signals (latency, traffic, errors, saturation) plus request *rate* give a service-level pulse; without them, incidents are diagnosed by guesswork in production.
  _Source: Google SRE book, "Monitoring Distributed Systems"_
- **Claim:** The current pipeline instruments code quality (lint, types) and tests (unit/e2e/mutation), but specifies no SLI/SLO design, no error budget, no alerting, no tracing, and no instrumentation contract for new features. Acceptance is deterministic SUT manipulation for correctness, not for observability.
  _Source: `docs/research/...` (implement/acceptance/ci-cd review, this analysis)_

**Pipeline additions:**
- Add an `observability` skill or fold it into `/implement`: for each spec, define 1–3 service-level indicators (golden signals for the SUT), emit an SLO + error budget, and add instrumentation that the acceptance harness can assert is present.
- Make `/bdd`/`/acceptance` optionally assert on observability side-effects (metric exists, log emitted with expected fields) for critical paths.
- Extend `/ci-cd` to run a smoke probe against staging that checks SLO health before promoting to prod.
- Add a `CONTEXT.md` convention: a per-service "Runtime Profile" section (golden signals + SLOs + where to find dashboards).

**Research to do:** Google SRE book "Monitoring Distributed Systems"; SRE Workbook on SLOs and error budgets; the "four golden signals" checklist applied to the SUT type.

### 3. Supply-chain security (beyond design-time STRIDE)

- **Claim:** STRIDE (already in your `threat-model` stage) models design-time architectural threats. A separate class of threats — the software supply chain (compromised dependencies, tampered build, injected secrets, unsigned artifacts) — is out of STRIDE's scope and requires dependency scanning, attestation, signing, and SBOM.
  _Source: SLSA (Supply-chain Levels for Software Artifacts); OWASP Software Supply Chain Security_
- **Claim:** Supply-chain attacks are operational, not design, failures: a malicious maintainer, a poisoned transit dependency, or an attacker who steals a CI secret to publish a forged artifact. They must be detected in the build/release path, not only in spec review.
  _Source: SLSA threat model (slsa.dev); CISA software supply chain guidance_
- **Claim:** The current pipeline's `ci-cd` skill uses Dependabot for dependency updates but has no dependency *vulnerability scanning*, no secret scanning, no artifact signing/provenance, and no SBOM generation. The threat-model stage is design-time only.
  _Source: `docs/research/...` (ci-cd/threat-model review, this analysis)_

**Pipeline additions:**
- Extend `/ci-cd` to add: (1) dependency vulnerability scanning (e.g., `npm audit`/Dependabot security alerts, or `dependency-track`), (2) secret scanning (e.g., Gitleaks/trufflehog) on PRs, (3) artifact signing + provenance (SLSA Level 3+) for published artifacts, (4) SBOM generation on release.
- Add a `supply-chain-slm` or fold into `threat-model`: map build/release trust boundaries (transit deps → artifact registry), distinct from design-time data flows.
- Make `/code-review` flag PRs that introduce new production dependencies by evaluating provenance/supply-chain posture (mirroring how it flags standards + spec today).
- Add a `CONTEXT.md` "Trust Boundaries" entry recording which artifact sources are trusted and at what SLSA level.

**Research to do:** SLSA framework (slsa.dev) and its levels; SLSA provenance + attestation spec; OWASP Software Supply Chain Security project; CISA SBOM guidance; in-toto/Sigstore provenance signing.

### 4. Performance & load (fitness for traffic)

- **Claim:** Secure, tested, observable code is not necessarily *performant under load*. Production readiness requires reasoning about throughput/latency bounds, load testing before traffic, performance budgets, and capacity planning — before users generate the load in prod.
  _Source: Brendan Gregg, "Systems Performance" (2013); SRE book "Load Generation" / capacity planning_
- **Claim:** The "four golden signals" include saturation as a capacity signal; without a load budget or performance budget, scaling failures and latency regressions reach users unvalidated.
  _Source: Google SRE book, "Monitoring Distributed Systems" (saturation)_
- **Claim:** The current pipeline has acceptance (correctness under deterministic SUT manipulation) and e2e tests, but no load/perf stage, no performance budget, and no latency SLO. Performance is left to "it works on my machine."
  _Source: `docs/research/...` (implement/acceptance review, this analysis)_

**Pipeline additions:**
- Add a `performance` skill (or stage in `/implement`): define a performance budget (p95 latency, error rate under target load) per spec, run a load test against a lower env, and gate promotion on the budget.
- Tie perf budgets into SLOs from §2 (latency SLO with a load dimension), so `/ci-cd` promotion and `/acceptance` assertions share a contract.
- Add load testing as a `/ci-cd` job gated on release branches (informative on PRs, blocking on promotion to prod).
- Record perf regressions the same way mutation regressions are handled today: failing budget → new test → re-run (a "perf-TDD" red→green loop).

**Research to do:** Performance budgets (Web.dev); SRE book capacity planning and load generation; Brendan Gregg "Systems Performance" for queueing/latency modeling; k6 vs. Locust vs. in-repo load tooling for the stack.

---

## Prioritization (tomorrow plan)

1. **Deployment** — highest leverage; without it, nothing ships safely. Pair with the SLO work: define "deployable" as "green tests + SLO budget in lower env."
2. **Supply-chain security** — high leverage, low-effort CI additions (audit, secret scanning) compound immediately; signing/attestation/SBOM follow for release artifacts.
3. **Observability + SLOs** — foundational for §1 (can't roll back on failure you can't measure) and §4 (need signals to define budgets).
4. **Performance & load** — depends on §2's signals/slo contract; defer load testing tooling choice until the SUT type/perf budget is in the spec.

## Pipeline additions checklist

- [ ] Add `deploy` intent to specs (`ready-to-deploy`) + a deployment skill.
- [ ] Define SLIs/SLOs/error budget per service in `CONTEXT.md` (Runtime Profile).
- [ ] `/ci-cd` + `ci.yml`/`deploy.yml`: deploy jobs, env promotion, rollback on SLO failure.
- [ ] `/ci-cd` + `ci.yml`: secret scanning (Gitleaks/trufflehog), `npm audit`/dependency-track, SBOM, artifact signing (SLSA/Sigstore).
- [ ] `threat-model` extension: build/release trust boundaries / supply-chain SLM.
- [ ] `/implement` + `/acceptance`: assert instrumentation presence; add perf budget + load test; gate promotion on perf.

---

## Canonical primary source URLs

- Google SRE book, table of contents: `https://sre.google/sre-book/table-of-contents/`
- Google SRE book, "Monitoring Distributed Systems" (four golden signals): `https://sre.google/sre-book/monitoring-distributed-systems/`
- SRE Workbook (SLOs, error budgets, SLI workshop): `https://sre.google/workbook/table-of-contents/`
- DevOps Research and Assessment (DORA): `https://dora.dev/`
- Martin Fowler, "Blue/Green Deployment": `https://martinfowler.com/bliki/BlueGreenDeployment.html`
- Martin Fowler, "Feature Toggle": `https://martinfowler.com/bliki/FeatureToggle.html`
- Martin Fowler, "Continuous Integration": `https://martinfowler.com/articles/continuousIntegration.html`
- SLSA framework: `https://slsa.dev/`
- SLSA provenance & attestation: `https://slsa.dev/provenance/`
- OWASP Software Supply Chain Security: `https://owasp.org/www-project-software-supply-chain-security/`
- CISA software supply chain: `https://www.cisa.gov/cybersecurity-supply-chain`
- CISA SBOM guidance: `https://www.cisa.gov/sbom`
- Sigstore (signing & transparency): `https://www.sigstore.dev/`
- in-toto (software supply-chain security): `https://in-toto.dev/`
- Web.dev, Performance Budgets 101: `https://web.dev/performance-budgets-101/`
- Brendan Gregg, "Systems Performance" (book): `https://www.brendangregg.com/sysperf.html`
- Jez Humble & Dave Farley, "Continuous Delivery" (book): Addison-Wesley, 2010.

---

*Generated by reviewing the current AGENTS.md pipeline (discovery, to-spec, bdd, implement, acceptance, ci-cd, threat-model) against production-readiness domains and mapping each to actionable skill/spec/CI additions and authoritative sources.*
