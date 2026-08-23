---
name: improve-codebase-architecture
description: Scan a codebase for deepening opportunities — refactors that turn shallow modules into deep ones — present candidates as an HTML report, then grill through the best one, keeping CONTEXT.md current as decisions crystallize.
when_to_use: Scan codebase for architecture improvements, find deepening opportunities, review module depth, propose refactors
disable-model-invocation: true
---

Surface architectural friction and propose **deepening opportunities**: refactors that turn shallow modules into deep ones. The aim is testability and navigability — every module should hide more than it exposes.

This command is informed by the project's domain model in `CONTEXT.md` and prior decisions in `docs/adr/`. Use the vocabulary in `references/codebase-design.md`.

## When to activate

- User says "improve the architecture" or "scan for deepening opportunities."
- After `/acceptance` — once a feature is implemented and verified, look for systemic friction.
- The user wants a visual report of architectural candidates before refactoring.

## Process

### 1. Explore

**Scope before you scan: YAGNI.** Deepening pays off where future changes are likely, so weight recent activity.

- If the user named a direction (a module, subsystem, pain point), take it and skip the inference below.
- Otherwise, walk recent `git log --oneline` to find hot spots — files and areas that keep coming up. If scattered with no clear hot spot, widen the net.

Read `CONTEXT.md` and any ADRs in the area you're touching first.

Then explore organically, noting friction:
- Where does understanding one concept require bouncing between many small modules?
- Where are modules **shallow** — interface nearly as complex as the implementation?
- Where do pure functions hide real bugs in their callers (no **locality**)?
- Where do tightly-coupled modules leak across their **seams**?
- Which areas are untested or hard to test through their current interface?

Apply the **deletion test** (see `references/codebase-design.md`): would deleting this module concentrate complexity, or just move it?

### 2. Present candidates as an HTML report

Write a self-contained HTML file to the OS temp directory. Resolve `$TMPDIR` (fallback `/tmp`), write to `<tmpdir>/architecture-review-<timestamp>.html`, open it for the user, and state the absolute path.

The report uses **Tailwind via CDN** for layout and **Mermaid via CDN** for diagrams. See `references/html-report.md` for the scaffold and card patterns.

For each candidate, render a card:
- **Files**: modules involved
- **Problem**: current friction
- **Solution**: plain English of what would change
- **Benefits**: in terms of locality and leverage, and how tests improve
- **Before / After diagram**: side-by-side illustration
- **Recommendation strength**: `Strong`, `Worth exploring`, or `Speculative`

End with a **Top recommendation** section.

Use `CONTEXT.md` vocabulary for the domain — if it defines "Order," talk about "the Order intake module," not "the FooBarHandler."

**ADR conflicts**: only flag a candidate that contradicts an ADR when the friction is real enough to warrant reopening it. Mark clearly: "contradicts ADR-0007, but worth reopening because…"

Do **not** propose interfaces yet. After writing the report, ask: "Which of these would you like to explore?"

### 3. Grill the selected candidate (single, bounded pass)

Not an autonomous loop: `/grilling` is scoped to the selected candidate's decision tree and terminates when that tree is resolved. Re-invoke `/improve-codebase-architecture` to explore a different candidate.

**Budget:** one `/grilling` pass per candidate per invocation. **Convergence:** the decision is settled (accepted, rejected-with-ADR, or deferred) and `CONTEXT.md` reflects the outcome.

Once the user picks a candidate:

1. **Grill the decision tree** — call `/grilling` to walk through: constraints, dependencies, the shape of the deepened module, what sits behind the seam, what tests survive.
2. **Update CONTEXT.md** — call `/domain-modeling` to keep the model current:
   - Naming a deepened module after a concept not in `CONTEXT.md`? Add the term.
   - Sharpening a fuzzy term? Update `CONTEXT.md` right there.
   - User rejects with a load-bearing reason? Offer an ADR so future reviews don't re-suggest it.
3. **Close out** — capture the decision in `docs/adr/` (only if it reopens or contradicts an existing ADR) and report the HTML report's absolute path so the user can revisit it.

## Worked example

User: "Our billing code has gotten messy — can you find architecture issues?"

- **Explore**: Read `CONTEXT.md` — defines "subscription," "invoice," "payment." Three modules in `src/billing/` import directly from each other. Deletion test: removing `PaymentProcessor` would concentrate payment logic into `Invoice` — it's a real abstraction, worth deepening.
- **Report**: HTML card for "Billing modules are shallow — `PaymentProcessor`, `Invoice`, and `Subscription` leak across seams." Before: three interconnected modules. After: `PaymentProcessor` becomes the deep module; `Invoice` and `Subscription` sit behind its seam.
- **Grilling**: User picks it. Grill the seam: "All payment operations go through `PaymentProcessor.process()` — invoices and subscriptions call this, never each other." Update `CONTEXT.md`: "PaymentProcessor = The deep module for all payment operations. _Avoid_: direct invoice-to-subscription coupling."
