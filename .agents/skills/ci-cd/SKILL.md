---
name: ci-cd
description: Set up GitHub Actions CI/CD — test workflows on PRs, Dependabot for dependencies, and a code-review trigger.
when_to_use: Set up CI/CD, configure Dependabot
disable-model-invocation: true
---

Set up the GitHub Actions plumbing so the pipeline runs automatically: tests on every PR, dependency updates on a schedule, and a hook for `/code-review`.

## When to activate

- New project with no CI/CD configured.
- User says "set up CI" or "create GitHub Actions workflows."
- Adding automated PR review to an existing workflow.

## Process

### 1. Detect the project type

- `package.json` → Node.js (npm / yarn / pnpm)
- `pyproject.toml` → Python
- `go.mod` → Go
- `Cargo.toml` → Rust
- `*.csproj` → .NET

Read the manifest to discover: test command, typecheck/lint command, build command (if any), language version.

### 2. Create the test workflow

Write `.github/workflows/test.yml`:

- **Triggers**: `push` to `main`, `pull_request`.
- **Steps**: checkout → setup-language → install → typecheck → lint → test.
- Use the manifest's commands.

Example (Node.js):

```yaml
name: Tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      - run: npm ci
      - run: npm run typecheck
      - run: npm test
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

`/code-review` runs as a model-invoked sub-agent — it's triggered manually or via a future webhook integration, not by GitHub Actions itself. Document the trigger in the PR template:

```
Before merging: run `/code-review` on this diff.
```

### 5. Commit and push

`git add -A && git commit -m "chore: set up CI/CD" && git push`

## Worked example

User: "Set up CI for the todo-app project."
- Detects `package.json` with `"test": "jest"`, `"typecheck": "tsc --noEmit"`, Node 18.
- Creates `.github/workflows/test.yml` (checkout + setup-node + ci + typecheck + test).
- Creates `.github/dependabot.yml` (weekly npm + GitHub Actions updates).
- Documents: run `/code-review` on each PR before merging.
- Commits `chore: set up CI/CD`.
