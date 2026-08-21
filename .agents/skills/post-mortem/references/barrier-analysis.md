# Barrier Analysis

A root-cause technique from safety engineering (1970s, built on Haddon's energy-damage model and post-Three-Mile-Island defense-in-depth practice). Instead of drilling down a single chain, it traces the **hazard path** and asks: "where should a protective barrier have caught this?" — surfacing missing or failed defenses.

## When to use it

- The incident had multiple contributing factors, or Five Whys hit a wall at a person-level answer.
- You want a **blameless** framing — barrier analysis shifts focus from "who erred" to "which defense failed."
- You are designing or auditing defenses (complementary to `/threat-model`).

## Core mechanics

1. Reconstruct the hazard path: **origin → … barriers … → target**.
2. At each stage, identify the **barrier that should have caught it**.
3. Classify each barrier's state:
   - **Present & functional** ✓ — it worked as intended.
   - **Partially failed** ⚠ — degraded; caught some but not all of the hazard.
   - **Bypassed** 🚫 — deliberately or accidentally circumvented.
   - **Absent** ∅ — no barrier at all.
4. For each failed/absent/bypassed barrier, ask "why wasn't it effective?" — that's your corrective angle.

## Barrier categories

| Type | Examples |
|---|---|
| **Physical** | guards, enclosures, interlocks |
| **Equipment / Design** | fail-safes, circuit breakers, schema constraints |
| **Administrative** | procedures, checklists, permits, PR gates |
| **Supervisory / Management** | audits, resource allocation, on-call coverage |
| **Warning devices** | alerts, monitoring, smoke detectors |
| **Human factors** | training, knowledge, SOP adherence |

## The Swiss cheese model (blameless framing)

Each barrier is a slice of "Swiss cheese" with holes (weaknesses). An incident occurs only when the holes in multiple layers **align**. This frames failure as systemic — no single barrier or person is blamed; the goal is to add or strengthen layers so future holes don't line up.

## Complement vs. replacement for Five Whys

- **Five Whys** → deep on one chain; gives you a single clear corrective action.
- **Barrier analysis** → broad; enumerates *all* intervention points.
- **Use both**: Five Whys finds the primary root cause; barrier analysis finds the missing/ineffective defenses. The post-mortem skill runs both.

## Sources

- Grokipedia, "Barrier analysis" (origin, mechanics, categories): `https://grokipedia.com/page/barrier_analysis`
- NERC Lessons Learned, "RCA Tools: Barrier Analysis" (barrier vs. Five Whys comparison): `https://www.nerc.com/globalassets/programs/event-analysis/lessons-learned/ll20210202_rca_tools_barrier_analysis.pdf`
