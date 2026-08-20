# Gherkin syntax quick reference
Authoritative: https://cucumber.io/docs/gherkin/reference and the cucumber/messages JSON Schema (github.com/cucumber/messages/blob/main/jsonschema/messages.md).

## File structure
- One `Feature` per `.feature` file.
- First keyword: `Feature:` (colon required, short description follows).
- `Rule` (Gherkin 6+) groups scenarios for one business rule; may carry `Background` and tags.

## Keywords
| Keyword | Purpose |
|---|---|
| `Feature:` | one feature per file; title + optional description |
| `Background:` | shared Given steps (runs before each scenario) |
| `Rule:` | one business rule; groups scenarios |
| `Scenario:` / `Example:` | synonym |
| `Scenario Outline:` | runs the scenario per `<row>` in `Examples` |
| `Given` | preconditions / initial state |
| `When` | the action / event under test |
| `Then` | observable expected outcome |
| `And`, `But` | inherit preceding keyword |
| `*` | neutral keyword |
| `"""` | Doc String (multi-line arg) |
| `\|` | Data Table |
| `@` | Tags |
| `#` | Comments (no block comments) |

## Rules
- One scenario = one behaviour; 3–5 steps per scenario.
- Step matching ignores the keyword — identical step text under different keywords is a duplicate.
- Colons: only after `Feature:`, `Scenario:`, `Background:`, `Rule:`, `Examples:`. A colon on a keyword that shouldn't have one silently ignores the test.
- Indentation: two spaces recommended; tabs allowed.
- Scenario Outline: at least one `Examples` table; parameters as `<column>`.
