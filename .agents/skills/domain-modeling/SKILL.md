---
name: domain-modeling
description: Actively build and sharpen a project's domain model: challenge terms, identify bounded contexts, map context relationships, and update CONTEXT.md and ADRs.
when_to_use: Sharpen fuzzy terms, identify bounded contexts, map context relationships, record an ADR, stress-test a domain concept
---

This is the **active** discipline: challenging terms, inventing edge-case scenarios, and writing the glossary and decisions down the moment they crystallise. It's for when you're changing the model, not just consuming it.

## File structure

Most repos have a single context:

```
/
├── CONTEXT.md
└── docs/
    └── adr/
```

Create files lazily: only when you have something to write. If no `CONTEXT.md` exists, create one when the first term is resolved. If no `docs/adr/` exists, create it when the first ADR is needed.

Multiple bounded contexts: when the codebase has more than one model, split `CONTEXT.md` into `CONTEXT-<context>.md` files (e.g. `CONTEXT-sales.md`, `CONTEXT-fulfillment.md`), one per context.

## When to activate

- User uses a term that conflicts with existing vocabulary, or introduces a vague/overloaded term.
- A domain decision needs recording as an ADR.
- Code contradicts the stated domain model.
- `to-spec` or `/bdd` flags a vocabulary issue during discovery.
- The same term means different things in different code paths (a bounded context boundary).
- Code needs to integrate with an external system or legacy model (anti-corruption layer needed).

## Process

### Challenge against the glossary

When the user uses a term that conflicts with `CONTEXT.md`, call it out. "Your glossary defines 'cancellation' as X, but you seem to mean Y. Which is it?"

### Sharpen fuzzy language

When the user uses vague or overloaded terms, propose a precise canonical term. "You're saying 'account': do you mean the Customer or the User? Those are different things."

### Stress-test with scenarios

When domain relationships are discussed, invent concrete scenarios that probe edge cases and force precision about boundaries between concepts.

### Cross-reference with code

When the user states how something works, check whether the code agrees. If you find a contradiction, surface it: "Your code cancels entire Orders, but you just said partial cancellation is possible. Which is right?"

### Identify bounded contexts

When the same term means different things in different code paths (e.g., "Order" in sales vs. "Order" in fulfillment), the boundary between those models is a **bounded context**. Document each context as a separate `CONTEXT-<name>.md` with its own glossary.

### Map context relationships

When bounded contexts interact, record the relationship type:
- **Partnership** — two contexts evolve together; shared roadmap.
- **Customer / Supplier** — downstream depends on upstream's model.
- **Conformist** — downstream silently conforms to upstream's model (no negotiation).
- **Anti-Corruption Layer** — downstream protects its model by translating from upstream's.

### Update CONTEXT.md inline

When a term is resolved, update `CONTEXT.md` right there. Define each term in one or two sentences (what it IS, not what it does). If the file doesn't exist yet, create it at the repo root with a `# {Context Name}` heading and a one-sentence context description. Only project-specific domain terms belong; general programming concepts don't. List synonyms under `_Avoid:_`.

### Offer ADRs sparingly

Only offer to create an ADR when all three are true:

1. **Hard to reverse:** changing your mind later is costly
2. **Surprising without context:** a future reader will wonder "why did they do it this way?"
3. **The result of a real trade-off:** there were genuine alternatives and you picked one for specific reasons

If any is missing, skip it. An ADR is a single paragraph: title + 1–3 sentences of context, decision, and why. Lives at `docs/adr/0001-slug.md` (scan for the highest existing number and increment).

**Context relationships** are ADR-worthy when the mapping type is a real trade-off (e.g., choosing an anti-corruption layer over conformist — hard to reverse, surprising without context).

## Worked example

Input: "We need to distinguish 'booking' from 'appointment' in the scheduling system."

- **Challenge:** "CONTEXT.md defines 'booking' as a confirmed reservation. You mentioned a tentative hold — is that a different concept?"
- **Sharpen:** "The tentative hold is a `reservation_pending`. Updating glossary: 'Appointment' = A time slot reserved for a patient, confirmed or pending. _Avoid_: booking, hold."
- **ADR offered:** Yes — choosing event-sourced storage is hard to reverse, surprising, and a real trade-off. Created `docs/adr/0001-event-sourced-appointments.md`.
- **Bounded context:** "Billing" also uses "appointment" — for a scheduled payment, not a patient slot. That's a different model. Creating `CONTEXT-billing.md` with a separate glossary. Mapping: Billing is the **Supplier** to Scheduling's **Customer**.
