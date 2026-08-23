---
name: ci-cd
description: Set up GitHub Actions CI/CD — test workflows on PRs, Dependabot for dependencies, and a code-review trigger.
when_to_use: Set up CI/CD, configure Dependabot
disable-model-invocation: true
---

Sets up GitHub Actions: tests on every PR, Dependabot on a schedule, and a `/code-review` trigger in the PR template. See `docs/research/github-integration-for-agent-skills.md` for the GitHub workflow model (claim/assign/close, `fixes #NNN` auto-close).

## When to activate

- New project with no CI/CD configured.
- User says "set up CI" or "create GitHub Actions workflows."

## Process

### 1. Detect the project type

| Manifest | Language |
|----------|----------|
| `package.json` | Node.js (npm / yarn / pnpm) |
| `pyproject.toml` | Python |
| `go.mod` | Go |
| `Cargo.toml` | Rust |
| `*.csproj` | .NET |

Read the manifest for: test command, typecheck/lint command, build command (if any), language version. Don't hardcode `npm` — use the project's package manager.

### 2. Create the test workflow

Write `.github/workflows/test.yml` with triggers on `push` to `main` and `pull_request`:

- **Model every test layer you have**, not just unit: a `typecheck-lint-test` job, an `e2e` job (with `npx playwright install --with-deps <browser>` first), and a `mutation` job (`stryker run`). Only install the Playwright browsers you actually use. Gate mutation on `push` to `main` (not PRs) so it informs rather than blocks.
- Use the manifest's commands and package manager.

Example (Node.js):

```yaml
name: Tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  typecheck-lint-test:
    name: Typecheck, Lint & Unit Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - run: npx tsc -b --noEmit
      - run: npx oxlint
      - run: npx vitest run

  e2e:
    name: E2E Tests (Playwright)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - name: Install Playwright browsers
        # browsers from playwright.config.ts projects (e.g. chromium,firefox,webkit)
        run: npx playwright install --with-deps chromium firefox webkit
      - run: npx playwright test

  mutation:
    name: Mutation Testing (Stryker)
    runs-on: ubuntu-latest
    if: github.event_name != 'pull_request'
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - run: npm run test:mutation
```

### 3. Create the Dependabot config

Write `.github/dependabot.yml`:

```yaml
version: 2
updates:
  - package-ecosystem: 'npm'
    directory: '/'
    schedule:
      interval: 'weekly'
  - package-ecosystem: 'github-actions'
    directory: '/'
    schedule:
      interval: 'weekly'
```

### 4. Wire in code-review

`/code-review` runs as a model-invoked sub-agent — triggered manually, not by GitHub Actions. Ensure `.github/PULL_REQUEST_TEMPLATE.md` exists with these items:

- [ ] All tests pass
- [ ] Lint/type checks pass
- [ ] Changes match acceptance criteria
- [ ] `/code-review` has been run on this diff

Link PRs to their originating discovery issue with `fixes #NNN` to auto-close on merge. Issue labels and tracker backend are defined in `docs/agents/issue-tracker.md` (written by `/bootstrap`), which `/discovery` consults when creating planning issues.

### 5. Commit and push

`git add -A && git commit -m "chore: set up CI/CD" && git push`

## Worked example

User: "Set up CI for the todo-app project."
- Detects `package.json` with `"test:unit": "vitest run"`, `"test:e2e": "playwright test"`, `"test:mutation": "stryker run"`, `"typecheck": "tsc --noEmit"`, `"lint": "oxlint"`, Node 22, pnpm.
- Creates `.github/workflows/test.yml` with three jobs: `typecheck-lint-test` (typecheck + lint + unit), `e2e` (`playwright install --with-deps chromium` + `playwright test`), `mutation` (`stryker run`, gated on push to `main`).
- Creates `.github/dependabot.yml` (weekly Node.js + GitHub Actions updates).
- Ensures `.github/PULL_REQUEST_TEMPLATE.md` includes the `/code-review` checklist item.
- Commits `chore: set up CI/CD`.
