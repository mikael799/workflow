# Testing
- Prefers Playwright as the end-to-end testing tool for React/TypeScript web applications. Confidence: 0.90
- Wants testing-strategy documentation to stay framework-agnostic: describe the test pyramid conceptually (unit → integration → e2e) per SUT type without hardcoding tool names, so skills adapt to any stack. Confidence: 0.90
- Skills should detect the SUT type and pick the appropriate testing approach (unit at code seams, e2e at UI/browser seam), or ask the user when the SUT type is ambiguous rather than assuming. Confidence: 0.90
- Expects the testing strategy and skill pipeline to cover the full test pyramid (unit tests at code seams plus end-to-end tests at the UI/browser seam), not just unit tests — flagged the absence of e2e as a pipeline gap when evaluating against a React app scenario. Confidence: 0.80
- Includes mutation testing as a standard QA pipeline step that runs after code review on the complete feature, not as an optional or one-off activity. Confidence: 0.85
- Mutation testing thresholds must be enforced as a CI gate (`break` score), not merely informational — without `break` set, Stryker exits 0 regardless of score, so the mutation job runs mutants but never fails the build. Configuration must include a `break` threshold so a low score gates the pipeline. Confidence: 0.85
