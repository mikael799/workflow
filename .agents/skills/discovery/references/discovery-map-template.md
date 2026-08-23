# Discovery map template

Used as the map body for both backends: GitHub issue body (label `discovery-map`) when `backend: github`, or written to `docs/specs/<feature>-discovery.md` when `backend: local-markdown`. The map is an **index**, not a store: it lists what's been resolved and points at where the detail lies. Reference tickets by **name** (title + link for GitHub, inline section heading for local-markdown), never a bare number.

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
