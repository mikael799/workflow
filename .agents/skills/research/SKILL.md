---
name: research
description: Investigate a question against high-trust primary sources and capture the findings as a Markdown file in the repo. Use when the user wants a topic researched, docs or API facts gathered, or reading legwork delegated to a background agent.
when_to_use: Research a topic, gather documentation, collect API facts, delegate reading legwork to a background agent
---

Spin up a **background agent** to do the research, so you keep working while it reads.

## Process

1. Investigate the question against **primary sources** (official docs, source code, specs, first-party APIs), not a secondary write-up of them. Follow every claim back to the source that owns it.
2. Write the findings to a single Markdown file, citing each claim's source.
3. After writing, re-read the report against the original question to confirm coverage and that every claim has a source.
4. Save it where the repo already keeps such notes; match the existing convention, and if there is none, put it somewhere sensible and **state where** in your final message.

## Edge cases

- If a primary source is inaccessible or paywalled, note that explicitly (with the URL) rather than substituting a secondary source.
- If sources conflict, report each position with its source and flag the discrepancy rather than silently picking one.

## Examples

Each finding should follow this pattern:

- **Claim:** A concise, atomic assertion.
- _Source: canonical URL or local file path_

(No body text beyond the source citation. Group claims under short section headings when the topic is broad.)
