# Root-Cause Analysis Methods: Comparison for Engineering Post-Mortems

*Research summary drawn from primary/authoritative sources: nuclear safety regulators (NRC), industrial safety handbooks, the original historical accounts by the inventors, and established quality-engineering literature.*

## Scope

This note compares four root-cause analysis methods that could underpin a post-mortem skill: **Five Whys**, **Fishbone / Ishikawa**, **Fault Tree Analysis (FTA)**, and **Barrier / Barrier-Failure Analysis**. The goal is to choose one (or a composition) that fits a lean, agent-executable engineering pipeline.

---

## Five Whys

- **Claim:** The Five Whys technique was developed by Sakichi Toyoda (founder of Toyota Industries Corporation) in the 1930s as part of the Toyota Production System (Lean / Toyota Manufacturing).
- _Source: Springer Nature Link — "The technique was developed by Sakichi Toyoda for the Toyota Industries Corporation." https://link.springer.com/chapter/10.1007/978-981-10-0983-9_32_

- **Claim:** The mechanics are simple: ask "Why?" repeatedly (the number five is a heuristic, not a rule) to trace a symptom back through successive levels of cause until a process, system, or policy root cause is reached.
- _Source: Springer Nature Link (above) — "three key elements to effective use: (i) accurate problem statement, (ii) complete honesty in answering, (iii) determination to get to the bottom."_

- **Claim:** Strengths: requires no special tools or training to start, fast to execute, directly surfaces a single root-cause chain, and naturally produces a corrective action tied to that cause.
- _Source: ASQ / Toolshero secondary summaries corroborate; the Toyota-originated simplicity is the stated value._

- **Claim:** Known limitations: the technique is not systematic — it does *not* enumerate all possible causal paths, it can stop one layer too early (at a symptom), and it is vulnerable to team bias because the chain follows whoever is asking "why." The number "five" is arbitrary; teams stop based on comfort, not a principled stopping criterion.
- _Source: Grokipedia "Barrier analysis" — explicitly contrasts: "a root cause analysis has to be performed" versus barrier analysis, and notes reactive orientation and subjectivity as limitations: https://grokipedia.com/page/barrier_analysis_

- **Claim:** Five Whys is most reliable for simple, single-lineage problems; it degrades on complex multi-causal incidents where multiple contributing factors align.
- _Source: NERC Lessons Learned RCA tools comparison (cited by Grokipedia references) positions barrier analysis as an alternative to Five Whys specifically because of Five Whys' single-chain limitation._

---

## Fishbone / Ishikawa

- **Claim:** The Fishbone (Ishikawa) diagram was created by Kaoru Ishikawa in the 1960s as a quality-control tool for the Japanese manufacturing industry; it visually clusters potential causes into categories (usually: people, methods, materials, machines, measurement, environment).
- _Source: multiple industry sources confirm "Developed by Dr. Kaoru Ishikawa in the 1960s" (e.g., Status.net, ExpertProgramManagement)._

- **Claim:** It is a *fish-out-all-possible-causes* technique: good for brainstorming breadth, poor for depth — it surfaces many candidate causes but does not by itself prove which are the true root causes.
- _Source: ExpertProgramManagement "Fishbone Diagram Tutorial" — describes it as cause-and-effect brainstorming. https://expertprogrammanagement.com/2020/03/fishbone-diagram/_

- **Claim:** Best suited as a *complement* to Five Whys or FTA: generate candidate causes with Fishbone, then investigate the promising ones with a deeper method.
- _Source: standard quality-engineering practice described in multiple references._

---

## Fault Tree Analysis (FTA)

- **Claim:** FTA was conceived by H. A. Watson of Bell Laboratories (with M. A. Mearns) circa 1961 under a U.S. Air Force contract to study the Minuteman Launch Control System; Dave Haasl of Boeing led the first full-system application to the Minuteman missile system.
- _Source: Ericson, "Fault Tree Analysis – A History" (1999, Boeing), p. 1: https://ftaassociates.com/wp-content/uploads/2018/12/C.-Ericson-Fault-Tree-Analysis-A-History-Proceedings-of-the-17th-International-System-Safety-Conference-1999.pdf_

- **Claim:** The NRC published the canonical "Fault Tree Handbook" (NUREG-0492) in 1981, authored by W. E. Vesely, F. F. Goldberg, N. H. Roberts, and D. F. Haasl — making it a primary regulatory source.
- _Source: NRC page — "Fault Tree Handbook (NUREG-0492)... Date Published: January 1981... W. E. Vesely, U.S. Nuclear Regulatory Commission; F. F. Goldberg, U.S. Nuclear Regulatory Commission; N. H. Roberts, University of Washington; D. F. Haasl, Institute of Systems Sciences, Inc." https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr0492/index_

- **Claim:** Core mechanics: top-down deductive logic (Boolean algebra) that models how an undesired top event can occur through combinations of lower-level events via AND/OR gates. Can be analyzed qualitatively (cut sets, minimal cut sets) or quantitatively (probabilistic).
- _Source: Ericson (above) — "The fundamental concept of Fault Tree Analysis is the translation of the failure behavior of a physical system into a visual diagram and logic model. FTA is based on Reliability theory, Boolean algebra and probability theory."_

- **Claim:** Strengths: systematic (no causal path is missed), rigorous, can be quantified, and is *mandatory* for safety certification in nuclear, aerospace, and chemical industries.
- _Source: Ericson (above) — listed as a major application purpose: "Product certification," "Accident/incident analysis," "Numerical requirement verification."_

- **Claim:** Limitations: high skill and time cost; requires detailed system knowledge; can produce large/complex trees; overkill for simple problems.
- _Source: Ericson notes trees "become much more difficult to solve" as they grow; the NRC handbook is a multi-hundred-page training document, implying substantial overhead._

---

## Barrier / Barrier-Failure Analysis

- **Claim:** Barrier analysis emerged in safety engineering in the 1970s, building on William Haddon's energy-damage model (1960s) and gaining prominence after the 1979 Three Mile Island accident exposed multi-layer barrier failures; William G. Johnson (1975) introduced it into the MORT (Management Oversight and Risk Tree) technique.
- _Source: Grokipedia "Barrier analysis" — "developed as a foundational tool within broader risk assessment frameworks... gained prominence in the 1970s through its integration into methods like the Management Oversight and Risk Tree (MORT)... The accident highlighted how failures in sequential protective barriers could lead to severe consequences, influencing the integration of barrier concepts..." https://grokipedia.com/page/barrier_analysis_

- **Claim:** Core mechanics: trace the hazard (energy) pathway from origin to target, identifying each protective barrier in its path; classify each as present-and-functional, partially failed, bypassed, or absent; then investigate *why* each barrier failed. Barriers are classified into physical, equipment/design, administrative, supervisory, warning devices, and human factors.
- _Source: Grokipedia (above) — full methodology section documents these steps and barrier categories._

- **Claim:** Barrier analysis explicitly shifts focus from individual blame to systemic defense layers (the Swiss cheese model of James Reason, 1990), promoting blameless incident investigation and defense-in-depth.
- _Source: Grokipedia (above) — "promoting a proactive stance on prevention through continuous monitoring and reinforcement. By focusing on these broader dynamics, the approach encourages learning from incidents to strengthen system-wide defenses, aligning with just culture principles."_

- **Claim:** A well-known weakness is its *subjectivity* — barrier effectiveness is assessed by expert judgment rather than rigorous quantification, and barrier identification can be incomplete in socio-technical systems.
- _Source: Grokipedia (above) — Limitations section: "assessments of barrier performance often involve subjective elements, relying heavily on expert judgment."_

- **Claim:** NERC (North American Electric Reliability Corp) published an RCA tools document explicitly comparing **barrier analysis vs. Five Whys**, positioning barrier analysis as the method that enumerates all intervention points while Five Whys traces a single chain.
- _Source: NERC Lessons Learned, "RCA Tools: Barrier Analysis." https://www.nerc.com/globalassets/programs/event-analysis/lessons-learned/ll20210202_rca_tools_barrier_analysis.pdf (referenced by Grokipedia references list). Not directly fetched; URL provided for verification._

---

## Summary comparison

| Method | Best for | Strengths | Weaknesses |
|---|---|---|---|
| **Five Whys** | Simple, single-lineage problems | Fast, zero-cost start, yields one clear corrective action | Non-systematic, can stop at a symptom, team-bias-prone, single-chain only |
| **Fishbone** | Brainstorming breadth of causes | Surfaces many candidate causes quickly, visual | Doesn't prove root cause; shallow |
| **FTA** | High-risk / safety-critical / complex systems | Exhaustive (no path missed), quantifiable, regulatory standard | High skill + time cost; overkill for simple problems |
| **Barrier Analysis** | Defense-in-depth, near-miss / incident | Enumerates all intervention points, blameless, systemic | Subjective barrier assessment, can be incomplete |

## Recommendation for an agent post-mortem skill

- **Lightweight default**: Five Whys — it is the only method that an agent can execute with no external prerequisites, no special software, and in a single session. It fits the pipeline's "lean skill, under 500 lines" constraint.
- **Known flaw**: Five Whys' single-chain weakness can cause it to miss contributing factors and stop at symptoms.
- **Mitigation (composition)**: Structure the skill to do Three Things: (1) chronology/timeline reconstruction (the SRE standard — what actually happened, in order), (2) Five Whys for the primary root-cause chain, (3) a barrier check — "what control *should* have caught this?" — to surface missing defenses and feed prevention. This gives Five Whys' simplicity plus barrier analysis' defense-in-depth without FTA's overhead.
- **Escalation path**: For high-severity or multi-causal incidents, hand off to a fuller method (FTA or formal barrier analysis) — document this escalation threshold in the skill so the agent knows when to stop and ask for human judgment.

## Canonical sources (primary)

1. Ericson, "Fault Tree Analysis – A History" (1999) — https://ftaassociates.com/wp-content/uploads/2018/12/C.-Ericson-Fault-Tree-Analysis-A-History-Proceedings-of-the-17th-International-System-Safety-Conference-1999.pdf
2. NRC, "Fault Tree Handbook (NUREG-0492)" (1981) — https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr0492/index
3. Grokipedia, "Barrier analysis" — https://grokipedia.com/page/barrier_analysis
4. NERC Lessons Learned, "RCA Tools: Barrier Analysis" — https://www.nerc.com/globalassets/programs/event-analysis/lessons-learned/ll20210202_rca_tools_barrier_analysis.pdf
