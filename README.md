# Agent Skills Pipeline

Lean, agent-orchestrated skills for **BDD** discovery, **DDD** domain modeling, **TDD** with mutation testing, and code review — integrated with GitHub for issue/PR workflow.

## Quick start

Install into any project with one command:

```bash
curl -sSL https://raw.githubusercontent.com/mikael799/workflow/main/scripts/install-skills.sh | bash
```

Or manually copy:

```bash
git clone --depth 1 https://github.com/mikael799/workflow.git /tmp/skills
cp -R /tmp/skills/.agents /your-project/.agents
cp /tmp/skills/AGENTS.md /your-project/
cp -R /tmp/skills/.github /your-project/
cp /tmp/skills/.commandcode/settings.json /your-project/.commandcode/
cp /tmp/skills/.gitignore /your-project/
```

## Pipeline

```
/to-spec → /domain-modeling → /grilling → /threat-model → /bdd → /implement → /code-review → /acceptance → /improve-codebase-architecture
                                                                                                                                 ↓ (if incident / failure)
                                                                                                                       /post-mortem → /to-spec (remediation)
```

Left to right is the happy path; `threat-model` is called in-parallel by `to-spec`, `bdd`, and `code-review`. `research` is called on-demand by `to-spec` and `improve-codebase-architecture`. `ci-cd` is a standalone setup skill. `setup` runs once before first use of the pipeline skills. `handoff` is used at session end.

### Skill summary

| Skill | Type | What it does |
|---|---|---|
| `setup` | user | One-time prompt-driven config: issue tracker backend + domain-docs layout |
| `to-spec` | user | Discovery map from loose requirement → ready-for-agent spec |
| `domain-modeling` | model | `CONTEXT.md` glossary, ADRs, bounded contexts, context mapping |
| `grilling` | model | One-round Socratic Q&A to resolve discovery tickets |
| `threat-model` | model | STRIDE threat modeling, DREAD scoring, security Gherkin scenarios |
| `bdd` | model | Gherkin feature files + QA specs from ready-for-agent specs |
| `implement` | user | Orchestrates TDD → code-review → acceptance → mutation, then commits |
| `tdd` | sub-skill | Red-green TDD per Gherkin scenario (inner loop of `implement`) |
| `code-review` | model | Two-axis review: Standards (conventions + smells + security) vs Spec |
| `acceptance` | model | Gherkin → SUT scripts → hard pass/fail (deterministic) |
| `improve-codebase-architecture` | user | HTML report of deepening opportunities + grilling loop |
| `post-mortem` | user | Blameless retrospective: Five Whys + barrier analysis → remediation tickets |
| `handoff` | user | Compacts the conversation into a handoff doc for a fresh agent |
| `refactor-for-agents` | model | Slims bloated agent docs/skill files (move-vs-delete, flatten references) |
| `write-for-agents` | model | Writes lean standing rules and skill instructions for reliable agent execution |
| `ci-cd` | user | GitHub Actions test workflow, Dependabot, PR review trigger |
| `research` | user | Background agent research → Claim/Source findings doc |

**User-invoked** skills require explicit `/skill-name` invocation. **Model-invoked** skills can be called by other skills or invoked directly.

## How to use

1. **Set up the repo**: `/setup` configures the issue tracker backend and domain-docs layout (run once before first use)
2. **Start a feature**: `/to-spec` with a loose requirement ("I want users to share todos")
3. **Threat model**: `/threat-model` identifies security risks via STRIDE and writes security Gherkin scenarios
4. **Write specs**: `/bdd` reads the spec, writes Gherkin + QA doc
5. **Build**: `/implement` runs TDD → code-review → acceptance → mutation, then commits
6. **Improve**: `/improve-codebase-architecture` scans the codebase for deeper modules
7. **Set up CI**: `/ci-cd` creates GitHub Actions workflows + Dependabot
8. **Learn from failure**: `/post-mortem` investigates incidents and feeds remediation back to `/to-spec`
9. **End or hand off**: `/handoff` compacts the session into a handoff doc for the next agent

## Project layout

```
your-project/
├── .agents/skills/      ← all skills (copied from here)
├── .github/             ← issue/PR templates + workflows (created by ci-cd)
├── .commandcode/        ← agent permissions config
├── AGENTS.md            ← this project's instructions
├── CONTEXT.md           ← ubiquitous language (created by domain-modeling)
├── docs/
│   ├── research/        ← research findings (Claim/Source)
│   ├── specs/           ← ready-for-agent specs + discovery maps
│   ├── qa/              ← QA spec documents
│   ├── gherkin/         ← .feature files
│   ├── verify/          ← acceptance step definitions
│   ├── adr/             ← Architecture Decision Records
│   ├── agents/          ← issue-tracker.md + domain.md (written by setup)
│   └── post-mortems/    ← blameless incident reports (written by post-mortem)
├── src/                 ← your code (created by implement)
└── tests/               ← your tests (created by tdd)
```

## Design principles

- **Lean**: each skill is under 500 lines; detail lives in `references/`
- **Self-documenting names**: `to-spec`, `grilling`, `bdd`, `acceptance` — the name describes the action
- **Progressive disclosure**: reference material behind pointers, not inline
- **Single source of truth**: each concept defined once
- **Positive framing**: instructions say what to do, not what to avoid
- **One source of truth per meaning**: no duplicated rationale

## Influences

This pipeline synthesizes three streams:

- **Matt Pocock's skills methodology** — the skill file structure (`SKILL.md` with progressive disclosure via `references/`), the agent pipeline concept, and the `to-spec` → `bdd` → `implement` flow
- **Robert C. Martin's clean architecture** — separation of concerns, test seams, the dependency inversion principle (tests at boundaries, not internals), and the test pyramid
- **Eric Evans' DDD** — bounded contexts, ubiquitous language, anti-corruption layers, and context mapping

See `docs/research/` for the primary-source research that grounded these integrations.
