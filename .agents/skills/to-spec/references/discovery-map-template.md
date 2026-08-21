# Discovery map template

Use for `docs/specs/<feature>-discovery.md`. The map is an **index**, not a store: it lists what's been resolved and points at where the detail lies.

```markdown
## Destination

<one line: the spec this discovery converges on>

## Notes

<domain; ubiquitous language from CONTEXT.md; skills to consult; standing preferences>

## Decisions so far

- <resolved ticket name>: <one-line gist of the answer>

## Frontier

<!-- open tickets whose prerequisites are settled --
each is a question you can ask without guessing at answers you haven't heard yet -->

### <ticket name — a sharp question>
<the question, sized for one grilling round; recommended answer>

## Fog

<!-- suspected questions you can tell are coming but can't yet phrase sharply -->

## Out of scope

<!-- work ruled beyond the destination -->
```
