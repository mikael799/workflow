# Pokedex

A Pokedex web app under `examples/`, used as a showcase for this repo's agent skills pipeline (`/to-spec` → `/domain-modeling` → `/bdd` → `/implement` → `/code-review` → `/acceptance`). See the repo-root `AGENTS.md` for the full pipeline.

## Agent skills

### Issue tracker

Local-markdown backend (set by `/setup`): discovery tickets are tracked inline in the Markdown discovery map at `docs/specs/`; `/to-spec` records decisions there and fires `/research` for data-source tickets — no GitHub issues are raised. Switch backends anytime by re-running `/setup`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `CONTEXT.md` + `docs/adr/` at this directory root. See `docs/agents/domain.md`.
