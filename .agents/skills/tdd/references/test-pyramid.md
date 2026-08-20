# Test pyramid

The test pyramid guides which layers to use for verifying Gherkin scenarios. The same scenario can be verified at multiple layers — choose the simplest one that exercises the real seam.

## The layers

- **Unit** — test at the code seam (function, class, method). Fastest, most granular. Appropriate when the SUT exposes a callable interface.
- **Integration** — test across module boundaries (API, database, message queue). Appropriate when the SUT integrates systems.
- **E2E** — test the full user journey through the system's outermost interface (browser DOM, CLI, external input). Appropriate when the real seam is end-user interaction.

## Decision rule

For each Gherkin scenario, verify it at the layer closest to the code surface that still tests real behavior:

- **Library** → unit tests at code seams.
- **HTTP API** → integration tests via HTTP.
- **Web/CLI app** → E2E tests through the user interface.

If the SUT type is ambiguous, ask the user to clarify the boundary before writing tests. The QA spec at `docs/qa/<feature>.md` documents which layer each scenario is verified at.
