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

## Step writing style (declarative)

- **Named actors** — use role-based or named actors (e.g. "the trainer", "Alice", "Free Frieda").
- **Given = context** — describe preconditions and state.
- **When = action** — the single event under test. Keep one per scenario.
- **Then = observable outcome** — assert on what the user sees: UI text, URL, response message.
- **Declarative** — describe *what* the behavior is. "When the trainer searches for 'pikachu'" not "When I type 'pikachu' in the search field".
- **One behavior per scenario** — ideally one `When` / one `Then` pair; split multi-behavior scenarios.
- **Concrete data** — use real-looking values (e.g. "Pikachu", "Bulbasaur") over placeholders like "User 1".
- **Feature description** — document business rules or the user story.
- **`And` / `But`** — chain same-type steps; `But` reads best for negative contrasts.
