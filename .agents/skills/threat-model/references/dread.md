# DREAD

Risk scoring framework. Score each threat 1–3 (low/medium/high), multiply for risk score.

| Factor | Question | 1 = Low | 2 = Medium | 3 = High |
|--------|----------|---------|------------|----------|
| **Damage** | How bad is the impact if exploited? | Minor | Moderate | Severe |
| **Reproducibility** | How easy is it to reproduce the exploit? | Hard | Moderate | Trivial |
| **Exploitability** | How easy is it to exploit? | Hard | Moderate | Trivial |
| **Affected users** | How many people are impacted? | One | Some | All |
| **Discoverability** | How easy is it to find this flaw? | Hard | Moderate | Obvious |

**Risk = Damage × Reproducibility × Exploitability × Affected × Discoverability**

| Score | Priority |
|-------|----------|
| 81–243 | Critical — fix now |
| 27–80 | High — fix this cycle |
| 1–26 | Medium/Low — track and revisit |
