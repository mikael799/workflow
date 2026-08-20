# Reviewer checklist baseline
Read as the rubric for the Standards sub-agent. Each item is a heuristic (never a hard rule); skip tooling-enforced checks, and let documented repo standards override.

## Complexity
Code that is a chore to reason about:

- The PR is more complex than it needs to be (lines, functions, classes). "Too complex" = can't be understood quickly **or** likely to cause bugs when modified.
- High cyclomatic complexity on changed functions.
- Over-engineering / speculative generality. → simplify; delete speculative code.

## Cleanup
Dead weight and stale residue left in the change:

- Dead code, unused imports/variables/parameters.
- Stale `TODO:`/`FIXME:` comments the change resolves.
- Deprecated code or docs the change makes obsolete.
- Existing-code inconsistencies the change brushes against — flag + suggest a follow-up TODO.

## Findings
- **Design** — interactions make sense; belongs here vs. a library; integrates well.
- **Functionality** — does what was intended; watch edge cases, concurrency, race conditions, deadlocks.
- **Tests** — tests added with the change; tests actually fail when code breaks; tests are simple and useful.
- **Naming** — names communicate intent.
- **Comments** — explain *why*, not *what*; stale comments removed; complex algorithms excepted.
- **Style** — conforms to style guide; non-guide points are nitpicks — don't block on them.
- **Consistency** — follow the style guide; flag legacy inconsistencies + suggest a cleanup TODO.
- **Documentation** — docs reflect the change; deprecated docs deleted; missing docs flagged.

## Review approach
These aren't findings — guardrails for the reviewing agent:

- Don't skip-read a block you don't understand; flag it (quote the hunk) so a human confirms.
- Read whole files + surrounding context so compounding small complexities don't slip through.
- Don't decide release timing; flag timing concerns for the team.
