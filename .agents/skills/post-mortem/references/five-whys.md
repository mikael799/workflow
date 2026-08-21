# Five Whys

Root-cause analysis technique developed by Sakichi Toyoda (1930s) within the Toyota Production System. Ask "why?" repeatedly to drill past a symptom to a systemic root cause — a missing control, test, or process, not a person.

## Checklist

1. State the problem clearly (the symptom, not a conclusion).
2. Ask "Why did this happen?" — answer must be a fact, not a person.
3. Ask "Why did *that* happen?" — again, fact-based.
4. Repeat 3–5 times total. The number "five" is a heuristic, not a hard rule — stop when you reach a **process / system / policy** cause.
5. **The stop test:** if the answer is "a person made a mistake" or "a typo," ask "why?" one more time. The real root cause is the system that let the mistake propagate.

## Warning signs you stopped too early (at a symptom)

- The final answer names a **person** ("the engineer forgot") rather than a **process** ("no checklist step for X").
- The fix would only prevent this **exact** instance, not the class of problem.
- You can construct a plausible "why" that goes deeper but you didn't.

## Example: shallow stop vs. systemic stop

- **Shallow:** "Why did the wrong data get deployed? → Because the engineer ran the wrong script." (blame → dead end)
- **Systemic:** "Why did the wrong data get deployed? → Because the engineer ran the wrong script. → Why was the wrong script runnable? → Because there's no pre-deploy validation on data loads. → Why no validation? → Because the data-pipeline checklist was never written." (missing process → actionable fix)

## Escalation: when Five Whys is not enough

Five Whys traces a **single** causal chain. It misses contributing factors when an incident has multiple independent branches. If the incident is clearly multi-causal, or high-severity, or you can't reach a systemic cause within 5 whys, do a barrier check instead (see `barrier-analysis.md`) — the post-mortem skill always runs both for this reason.
