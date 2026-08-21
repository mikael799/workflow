# Workflow Skills

Lean, agent-orchestrated skills for BDD discovery, DDD domain modeling, and code review.

## Pipeline

```
/to-spec → /domain-modeling → /bdd → /implement → /code-review → /acceptance
                                                                              ↓ (if incident / failure)
                                                                      /post-mortem → /to-spec (remediation)
```

- **to-spec** — chart a discovery map from loose requirements into `ready-for-agent` specs
- **domain-modeling** — build/update `CONTEXT.md` glossary and ADRs; challenge fuzzy terms
- **bdd** — author Gherkin feature files and QA specs from ready-for-agent specs
- **implement** — turn specs into code, open a PR
- **code-review** — review PR diffs against project standards and acceptance criteria
- **acceptance** — deterministic validation via system-manipulating scripts
- **post-mortem** — blameless incident investigation; feeds remediation back into `/to-spec`

## Layout

```
.agents/skills/<name>/SKILL.md    — each skill (frontmatter: name, description, when_to_use)
.agents/skills/<name>/references/ — reference/checklist materials
docs/research/                    — research findings (Claim/Source format)
docs/specs/                       — ready-for-agent specs + discovery maps
docs/gherkin/                     — feature files
docs/qa/                          — QA spec documents
docs/adr/                         — Architecture Decision Records
CONTEXT.md                        — ubiquitous language glossary
```

## Conventions

- Skills stay lean (under 500 lines); use `references/` for detail
- Standards use `## When to activate`, `## Process`, `## Worked example`, `## Examples`
- Read `CONTEXT.md` for ubiquitous language before writing specs or Gherkin
- Research findings go in `docs/research/` with Claim/Source format
- ADRs created only when: hard to reverse, surprising without context, real trade-off

## Commit conventions

Use Conventional Commits: `type(scope): subject`.

- **feat(skill):** adding or refactoring a skill
- **docs:** documentation, AGENTS.md, research notes
- **fix:** bug fixes
- **chore:** tooling, config, dependencies

Link issues and PRs with `fixes #NNN` in the body. PRs that close issues use the same syntax in their body — GitHub auto-closes on merge.

## GitHub workflow

- Planning tickets → GitHub Issues (discovery map + child tickets)
- Implementation → branch + PR with `fixes #NNN` (auto-closes issue on merge)
- Keep PRs small and focused (single concern)
- Review feedback → iterative agent/human co-authoring on the PR
- See `.github/` for templates and workflows
