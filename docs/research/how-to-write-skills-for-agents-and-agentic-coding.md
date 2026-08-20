# Research Report: How to Write Skills for Agents & Agentic Coding
*Primary-source findings across 10 platforms*

## Executive Summary

A "skill" is a portable bundle of metadata, instructions, and optional resources (scripts, templates, reference files) that augments an AI agent with domain expertise. All 10 platforms surveyed converge on a `SKILL.md` manifest file with YAML frontmatter, but they differ significantly in discovery, loading strategy, runtime behavior, and invocation model.

**The unifying standard:** The [Agent Skills open standard](https://agentskills.io/specification) (originated by Anthropic) defines the canonical `SKILL.md` format: a YAML frontmatter block (`name`, `description` required; `license`, `compatibility`, `metadata`, `allowed-tools` optional) followed by a markdown body, inside a directory named to match the skill. Command Code, Claude Code, Microsoft Agent Framework, OpenAI (API Skills), and CrewAI all implement this standard either directly or with extensions.

**Key divergence:** OpenAI Agents SDK and LangChain/AutoGen do NOT use the `SKILL.md` file format. Instead, they define "tools" as code-level objects (Python functions, classes, or JSON-schema descriptors) and "handoffs" as agent-to-agent delegation primitives. These are programmatic skill definitions rather than filesystem-based manifests.

---

## 1. Skill/Ability Definition Formats (Manifest Schemas)

### 1A. The Agent Skills Open Standard (SKILL.md manifest)

**Source:** https://agentskills.io/specification  
**Originated by:** Anthropic, adopted by Command Code, Claude Code, Microsoft Agent Framework, OpenAI API Skills, CrewAI

The canonical skill manifest is a file named `SKILL.md` at the root of a directory:

```
skill-name/
├── SKILL.md          # Required: frontmatter + instructions
├── scripts/          # Optional: executable code
├── references/       # Optional: documentation
└── assets/           # Optional: templates, resources
```

**Frontmatter (YAML, between `---` markers):**

| Field | Required | Constraints |
|-------|----------|-------------|
| `name` | Yes | 1–64 chars; lowercase letters, numbers, hyphens only; must not start/end with hyphen, no consecutive hyphens; must match parent directory name |
| `description` | Yes | 1–1024 chars; non-empty; describes what the skill does AND when to use it; should include keywords for discovery |
| `license` | No | License name or reference to a bundled license file |
| `compatibility` | No | Max 500 chars; environment requirements (packages, system tools, network, intended product) |
| `metadata` | No | Arbitrary key-value mapping (string keys → string values) |
| `allowed-tools` | No | Space-separated string of pre-approved tools (experimental) |

**Minimal example:**
```yaml
---
name: pdf-processing
description: Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
---
```

The body after frontmatter is markdown with the skill's step-by-step instructions, examples, and edge cases. No format restrictions on the body.

**Validation:** The [agentskills/agentskills](https://github.com/agentskills/agentskills) repo (note: Anthropic's is `anthropics/skills`) provides `skills-ref` CLI for validation: `skills-ref validate ./my-skill`.

---

### 1B. Claude Code (extends the standard with extra frontmatter fields)

**Source:** https://code.claude.com/docs/en/skills  
**Standard fields:** `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`  
**Claude Code extension fields:** `argument-hint`, `when_to_use`, `disable-model-invocation`, `user-invocable`, `disallowed-tools`, `arguments`, `model`, `effort`, `context`, `agent`, `background`, `hooks`, `paths`, `shell`

**Full frontmatter table (Claude Code):**

| Field | Required | Description |
|-------|----------|-------------|
| `name` | No | Display name; defaults to directory name. In plugin skills, sets the command segment. |
| `description` | Recommended | What the skill does and when to use it. Combined with `when_to_use`, capped at 1,536 chars in listing. |
| `when_to_use` | No | Additional trigger context (phrases, example requests) appended to description for auto-invocation matching. |
| `argument-hint` | No | Shown during autocomplete (e.g., `<branch> [--draft]`). |
| `arguments` | No | Named positional arguments for `$name` substitution. Space-separated string or YAML list. |
| `disable-model-invocation` | No | `true` hides from model auto-loading; only explicit `/name` runs it. |
| `user-invocable` | No | `false` hides from `/` menu; model can still invoke. |
| `allowed-tools` | No | Tools Claude can use without per-use approval during the invocation turn. |
| `disallowed-tools` | No | Tools removed from Claude's available pool while skill is active. |
| `model` | No | Pin a model for the skill's work. |
| `effort` | No | Reasoning-effort hint: `low`, `medium`, `high`, `xhigh`, `max`, or `inherit`. |
| `context` | No | `fork` to run in a subagent context. |
| `agent` | No | Subagent type (`Explore`, `Plan`, `general-purpose`, or custom). |
| `background` | No | With `context: fork`, `false` waits for result in-turn. Default `true`. |
| `hooks` | No | Hooks registered for the session when skill is invoked. |
| `paths` | No | Glob patterns that limit when the skill auto-activates. |
| `shell` | No | `bash` (default) or `powershell`. |
| `metadata` | No | Free-form key-value map; not acted on by Claude Code. |
| `license` | No | Part of the Agent Skills spec. |
| `compatibility` | No | Environment requirements (spec field). |

**Important restriction (Claude Code):** For skills that are uploaded through claude.ai, the Skills API, or packaged with `package_skill.py`, ONLY these 6 fields are allowed: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`. Including any other field causes a hard error: `Unexpected key(s) in SKILL.md frontmatter: argument-hint. Allowed properties are: allowed-tools, compatibility, description, license, metadata, name`.

**String substitution placeholders:** `$ARGUMENTS`, `$ARGUMENTS[N]` / `$N`, `$name`, `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SESSION_ID}`, `${CLAUDE_EFFORT}` (with `${CLAUDE_*}` aliases). Only these known tokens are substituted; other `${...}` (e.g., `${HOME}`) is left untouched. Substitutes in a single pass, literally (argument text can't re-trigger expansion).

**Dynamic context injection:** `!`command`` inline form and `!` fenced blocks run shell commands before the body reaches the model; output replaces the placeholder. Can be disabled via `disableSkillShellExecution: true` in settings.json.

**Storage locations:**
| Level | Path | Scope |
|-------|------|-------|
| Enterprise | managed settings dir | All users in org |
| Personal | `~/.claude/skills/<name>/SKILL.md` | All personal projects |
| Project | `.claude/skills/<name>/SKILL.md` | This project only |
| Plugin | `<plugin>/skills/<name>/SKILL.md` | Where plugin is enabled |
| Nested | `<subdir>/.claude/skills/` | Loads when Claude works in that subdir |

**Resolution priority (high → low):** enterprise → personal → project → plugin (namespaced) → bundled → synced-from-claude.ai.

**Invocation:** `/skill-name` (exact), `/skill-name` inline (anywhere in prompt), inferred suggestion (auto-match), `/skill:<name>` (namespace form that always resolves to a skill even if shadowed).

---

### 1C. Command Code (extends the standard)

**Source:** https://commandcode.ai/docs/skills

Command Code implements the [Agent Skills open standard](https://agentskills.io) with the same core frontmatter (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`) plus these extensions:

| Field | Required | Behavior |
|-------|----------|----------|
| `argument-hint` | No | Shown next to skill in `/` menu. |
| `when_to_use` | No | Trigger context appended to description in model catalog. |
| `disable-model-invocation` | No | `true` hides from model entirely; only `/skill-name` runs it. |
| `user-invocable` | No | `false` hides from `/` menu; model can still invoke. |
| `disallowed-tools` | No | Tools the skill should not use. |
| `arguments` | No | Ordered names for positional args (`$issue` `$branch`). |
| `model` | No | Pin a model. |
| `effort` | No | `low`, `medium`, `high`, `xhigh`, `max`, or `inherit`. |

Storage locations: `~/.commandcode/skills/` (user), `.commandcode/skills/` (project), `.agents/skills/` (compatibility — Command Code reads these automatically). Extra locations configurable via `settings.json` `skills` array or `--skill` CLI flags.

CLI: `cmd skills add <owner/repo> [--global|-g] [--force|-f] [--skill|-s <name>]`, `cmd skills list [--debug]`, `cmd skills remove <name> [--global|-g] [--yes|-y]`.

Command Code-specific placeholder aliases: `${COMMANDCODE_SKILL_DIR}`, `${COMMANDCODE_PROJECT_DIR}`, `${COMMANDCODE_SESSION_ID}`, `${COMMANDCODE_EFFORT}` (alongside `${CLAUDE_*}` aliases).

---

### 1D. Microsoft Agent Framework / AutoGen (agent-framework skills)

**Source:** https://learn.microsoft.com/en-us/agent-framework/agents/skills

Microsoft's implementation follows the [agentskills.io specification](https://agentskills.io/specification#name-field) with the same frontmatter: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`.

Four-stage **progressive disclosure** pattern:
1. **Advertise** (~100 tokens per skill): Skill names and descriptions injected into system prompt at run start.
2. **Load** (<5000 tokens recommended): Agent calls `load_skill` tool to retrieve full SKILL.md body.
3. **Read resources** (as needed): Agent calls `read_skill_resource` to fetch supplementary files (references, templates, assets).
4. **Run scripts** (as needed): Agent calls `run_skill_script` to execute bundled scripts.

`load_skill` is always advertised. `read_skill_resource` is advertised only when at least one skill has resources. `run_skill_script` is advertised only when at least one skill has scripts.

**Source types:**
- **File-based** — `SKILL.md` discovered from filesystem directories
- **Code-defined** — inline skills via `AgentInlineSkill` (C#) or `InlineSkill` (Python) with `SkillFrontmatter(name, description)` + instructions + resources + scripts
- **Class-based** — `AgentClassSkill<T>` (C#) or `ClassSkill` (Python), bundle skills in a class with `[AgentSkillResource]`/`[AgentSkillScript]` attributes (C#) or `@ClassSkill.resource`/`@ClassSkill.script` decorators (Python)
- **MCP-based** — discovered from MCP servers exposing skills under `skill://` URI scheme

**Provider:** `AgentSkillsProvider` (C#) / `SkillsProvider` (Python) — wraps sources and registers the `load_skill`, `read_skill_resource`, `run_skill_script` tools.

All three skill tools require approval by default. Can auto-approve with `AgentSkillsProvider.ReadOnlyToolsAutoApprovalRule` or `agent_framework.SkillsProvider.read_only_tools_auto_approval_rule`.

---

### 1E. CrewAI Skills

**Source:** https://docs.crewai.com/en/concepts/skills

CrewAI skills are **filesystem-based directories** with a `SKILL.md` manifest, following the same frontmatter spec:

| Field | Required | Description |
|-------|----------|-------------|
| `name` | Yes | 1–64 chars. Lowercase alphanumeric and hyphens. Must match directory name. |
| `description` | Yes | 1–1024 chars. Describes what the skill does and when to use it. |
| `license` | No | License name or reference to bundled license file. |
| `compatibility` | No | Max 500 chars. Environment requirements. |
| `metadata` | No | Arbitrary string key-value mapping. |
| `allowed-tools` | No | Space-delimited list of pre-approved tools. Experimental — does NOT provision tools. |

**Directory structure:**
```
my-skill/
├── SKILL.md              # Required
├── scripts/              # Optional
├── references/           # Optional
└── assets/               # Optional
```

**Key distinction:** Skills (inject instructions/context) ≠ Tools (callable functions). The `allowed-tools` field is experimental metadata only — it does NOT provision or inject tools. Tools must be set separately via `tools=[]`, `mcps=[]`, or `apps=[]`.

**Progressive disclosure:** Discovery (name, description, frontmatter) → Activation (full SKILL.md body) → Resources (resource directory catalog).

**CLI lifecycle:** `crewai create skill <name>` (scaffold), `crewai skill publish` (publish to org registry, version-pinned), `crewai skill install @org/name` (install), `crewai skill list`.

**Loading:** With `skills=["./skills"]`, the directory is discovered at setup but full instructions are NOT placed in every prompt. The agent reviews metadata on each execution and loads only a skill that applies. Loaded instructions are scoped to that execution. `activate_skill()` makes skills always-on.

---

### 1F. OpenAI Skills API (API-level skill bundles)

**Source:** https://developers.openai.com/api/docs/guides/tools-skills

OpenAI defines a "skill" as a **versioned bundle of files plus a `SKILL.md` manifest** (frontmatter + instructions). Skills are compatible with the open [Agent Skills standard](https://agentskills.io/home).

**Manifest format:** Same `SKILL.md` with YAML frontmatter (name, description) + markdown body.

**Two form factors:**
1. **Hosted, container-based execution** — skills mounted via `tools[].environment.skills` in the Responses API
2. **Local execution** — skills loaded from local file paths

**Attachment format (hosted shell):**
```json
{
  "type": "shell",
  "environment": {
    "type": "container_auto",
    "skills": [
      { "type": "skill_reference", "skill_id": "<skill_id>" },
      { "type": "skill_reference", "skill_id": "<skill_id>", "version": 2 }
    ]
  }
}
```

**Attachment format (local shell):**
```json
{
  "name": "csv-insights",
  "description": "Summarize CSV files and produce a markdown report.",
  "path": "<path-to-skill-folder>"
}
```

**Inline skills:** Base64-encoded zip bundle in `environment.skills` with `"type": "inline"`.

**Curated skills:** Identified by name (e.g., `openai-spreadsheets`).

**Limits:** 50 MB max zip upload, 500 max files per skill version, 25 MB max uncompressed file size. `SKILL.md` matching is case-insensitive. Exactly one `skill.md`/`SKILL.md` allowed.

**Upload (multipart):**
```bash
curl -X POST 'https://api.openai.com/v1/skills' \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -F 'files[]=@./basic_math/SKILL.md;filename=basic_math/SKILL.md;type=text/markdown' \
  -F 'files[]=@./basic_math/calculate.py;filename=basic_math/calculate.py;type=text/plain'
```

**Versioning:** `default_version` used when version not provided; `latest_version` tracks newest. `skill_reference.version` accepts integer or `"latest"`.

**Discovery:** Before a skill runs, the platform adds each skill's `name`, `description`, and `path` to user prompt context so the model knows what's available. The model reads the full SKILL.md via the `path`.

---

### 1G. OpenAI Agents SDK (programmatic tools & handoffs — NOT SKILL.md)

**Sources:** https://openai.github.io/openai-agents-python/tools/, https://openai.github.io/openai-agents-python/handoffs/, https://openai.github.io/openai-agents-python/agents/

The OpenAI Agents SDK does NOT use `SKILL.md` files. Instead, it defines skills as **code-level primitives**: tools and handoffs.

**Agent definition (`Agent` class):**
| Property | Required | Description |
|----------|----------|-------------|
| `name` | Yes | Human-readable agent name. |
| `instructions` | No | System prompt or dynamic instructions callback. |
| `model` | No | Which LLM to use. |
| `model_settings` | No | `temperature`, `top_p`, `tool_choice`, etc. |
| `tools` | No | List of tools (FunctionTool, hosted tools, etc.). |
| `handoffs` | No | List of Handoff or Agent objects for delegation. |
| `mcp_servers` | No | MCP servers providing MCP-backed tools. |
| `input_guardrails` | No | Input validation checks. |
| `output_guardrails` | No | Output validation checks. |
| `output_type` | No | Structured output type (Pydantic model, dataclass, etc.). |
| `hooks` | No | Lifecycle callbacks. |
| `tool_use_behavior` | No | How tool results are handled. |

**Function tools (`@tool` decorator):**
- Name from function name (or `name_override`)
- Description from docstring (or `description` param)
- Schema auto-generated from type annotations + docstring (via `inspect` module + `griffe` + `pydantic`)
- Supports `Annotated[]` for parameter descriptions with Pydantic `Field`
- `params_json_schema` is the generated JSON schema
- `on_invoke_tool` async callback receives `ToolContext` + JSON args string
- Timeouts via `@function_tool(timeout=...)` with `timeout_behavior` options: `"error_as_result"`, `"raise_exception"`, or custom `timeout_error_function`

**Custom function tools (`FunctionTool` class):**
```python
FunctionTool(
    name="process_user",
    description="Processes extracted user data",
    params_json_schema=FunctionArgs.model_json_schema(),
    on_invoke_tool=run_function,
)
```
Fields: `name`, `description`, `params_json_schema`, `on_invoke_tool`.

**Agents as tools (`Agent.as_tool()`):** Turns an agent into a callable tool.
```python
Agent.as_tool(
    tool_name="translate_to_spanish",
    tool_description="Translate the user's message to Spanish",
    parameters=TranslationInput,  # Pydantic model for structured input
    include_input_schema=True,
    input_builder=...,
    needs_approval=...',
)
```

**Handoffs (`handoff()` function):**
| Parameter | Description |
|-----------|-------------|
| `agent` | The agent to hand off to. |
| `tool_name_override` | Default: `transfer_to_<agent_name>`. |
| `tool_description_override` | Override default tool description. |
| `on_handoff` | Callback executed when handoff is invoked. |
| `input_type` | Pydantic schema for handoff tool-call arguments. |
| `input_filter` | Filter what history the receiving agent sees. |
| `is_enabled` | Boolean or function for runtime enabling/disabling. |
| `nest_handoff_history` | Per-handoff override for `RunConfig.nest_handoff_history`. |

**Hosted tools (built-in):** `WebSearchTool`, `FileSearchTool`, `CodeInterpreterTool`, `HostedMCPTool`, `ImageGenerationTool`, `ToolSearchTool`, `ProgrammaticToolCallingTool`.

**Hosted container shell + skills:** `ShellTool` with `environment={"type": "container_auto", "skills": [skill_ref]}` where `skill_ref = {"type": "skill_reference", "skill_id": "...", "version": "1"}`. Local shell mode uses `{"name": "...", "description": "...", "path": "<folder>"}`.

---

### 1H. LangChain (tools as code objects)

**Sources:** https://docs.langchain.com/oss/python/langchain/tools, https://docs.langchain.com/oss/python/langchain/multi-agent/skills

LangChain does NOT use `SKILL.md` files natively. It defines tools as code objects. The `deepagents` package provides a `SkillsMiddleware` for progressive disclosure.

**Tool definition (`@tool` decorator):**
```python
from langchain.tools import tool

@tool
def search_database(query: str, limit: int = 10) -> str:
    """Search the customer database for records matching the query.
    
    Args:
        query: Search terms to look for
        limit: Maximum number of results to return
    """
    return f"Found {limit} results for '{query}'"
```

**Tool structure fields:**
- `name`: str (from function name or `name="web_search"` override)
- `description`: str (from docstring or `description="..."` override)
- `args_schema`: Pydantic BaseModel or JSON Schema dict (`args_schema=WeatherInput`)
- `return_direct`: bool (short-circuits agent loop, returns tool output as final response)
- `response_format`: For structured output

**Tool discovery & naming rules:**
- Type hints required (define input schema)
- Docstring used for description; should be informative and concise
- Prefer `snake_case` tool names (e.g., `web_search` not `Web Search`)
- Reserved parameter names: `config` (RunnableConfig), `runtime` (ToolRuntime)

**Tool return types:** `string` (human-readable), `object` (structured dict), `Command` (updates graph state), multimodal content (text + images in one result), or `Command` with `graph=Command.PARENT`.

**Runtime context access (`ToolRuntime`):**
- `runtime.state` — short-term memory (conversation state)
- `runtime.context` — immutable per-run config (user IDs, session info)
- `runtime.store` — long-term persistent memory (survives across conversations)
- `runtime.stream_writer` — emit real-time progress updates
- `runtime.execution_info` — thread ID, run ID, attempt number
- `runtime.server_info` — assistant ID, graph ID, authenticated user

**Skills integration (Deep Agents / LangChain v1):**
```python
from deepagents.middleware import SkillsMiddleware
agent = create_agent(
    model="gpt-5.5",
    tools=[load_skill],
    middleware=[SkillsMiddleware(backend=backend, sources=["./skills/"])],
)
```
The skills pattern uses progressive disclosure: the agent loads specialized prompts on-demand via a `load_skill` tool. Skills are "prompt-driven specializations" — conceptually identical to Agent Skills / llms.txt.

LangChain also references `skills` in [https://docs.langchain.com/oss/python/langchain/multi-agent/skills](https://docs.langchain.com/oss/python/langchain/multi-agent/skills) and points to [https://github.com/langchain-ai/langchain-skills](https://github.com/langchain-ai/langchain-skills) for ready-to-use skills.

---

### 1I. CrewAI Tools

**Source:** https://docs.crewai.com/en/concepts/tools

CrewAI tools use a Pydantic-based schema (subclassing `BaseTool` or the `@tool` decorator).

**BaseTool subclass structure:**
```python
from crewai.tools import BaseTool
from pydantic import BaseModel, Field

class MyToolInput(BaseModel):
    argument: str = Field(..., description="Description of the argument.")

class MyCustomTool(BaseTool):
    name: str = "Name of my tool"
    description: str = "What this tool does."
    args_schema: Type[BaseModel] = MyToolInput
    def _run(self, argument: str) -> str:
        return "Tool's result"
```

**Tool fields:**
- `name`: str — unique identifier
- `description`: str — what the tool does, how to use it
- `args_schema`: Pydantic BaseModel — input schema with field descriptions
- `_run(self, ...)` or `_arun(self, ...)` — sync or async implementation

**@tool decorator:**
```python
from crewai.tools import tool

@tool("custom_tool_name")
def my_tool(question: str) -> str:
    """Clear description for what this tool is useful for."""
    return "Result from your custom tool"
```

**Typed outputs (Pydantic models):** Define output model; direct Python calls receive the raw object; agent receives JSON serialized.

**Tool failure handling:** `ToolFailure(message, code, retryable)` — declarative failure detection (never guesses from string content). `tool_failure_policy`: `ignore` | `warn` (default) | `raise`. Most specific wins: tool → task → agent → crew → warn.

**Caching:** `cache_function` attribute for fine-grained cache control.

---

### 1J. Model Context Protocol (MCP)

**Source:** https://modelcontextprotocol.io/specification/draft/server/tools

MCP is a **protocol** (JSON-RPC over stdio or HTTP), not a filesystem manifest format. Tools are defined as JSON objects transmitted over the wire.

**Tool definition (data type):**
| Field | Required | Description |
|-------|----------|-------------|
| `name` | Yes | Unique identifier (1-128 chars; `[A-Za-z0-9_.-]`; case-sensitive) |
| `title` | No | Human-readable display name |
| `description` | Yes | Human-readable description of functionality |
| `inputSchema` | Yes | JSON Schema defining expected parameters |
| `outputSchema` | No | JSON Schema defining expected output structure |
| `icons` | No | Array of `{src, mimeType, sizes}` for UI display |
| `annotations` | No | Properties describing tool behavior (audience, priority, etc.) |

**Protocol messages:**
- `tools/list` — discover available tools (supports pagination + caching via `cursor` and `nextCursor`)
- `tools/call` — invoke a tool with `{name, arguments, inputResponses?}`

**Tool names:** 1-128 chars, `[A-Za-z0-9_.-]`, case-sensitive, unique within a server. Collisions across servers handled by client prefixing with server identifier.

**Input schema rules:**
- MUST be valid JSON Schema object (not null)
- Defaults to 2020-12 if no `$schema` field
- For no parameters: `{ "type": "object", "additionalProperties": false }` (recommended) or `{ "type": "object" }`

**Output schema:** Tools MAY provide `outputSchema` for validating structured results.

**Tool result types:**
- `content`: array of `{type: "text"|"image"|"audio"|"resource_link"|"embedded_resource", ...}`
- `isError`: boolean (tool execution errors)
- `structuredContent`: JSON value conforming to `outputSchema`

**Capabilities:** Server declares `tools` capability with `listChanged` boolean (emits `notifications/tools/list_changed` when tool list changes).

**Stateful tools:** No protocol-level session; state maintained via explicit handles returned from creation tools and passed as arguments to subsequent calls.

**x-mcp-header extension:** Designates parameters to be mirrored as HTTP headers (`Mcp-Param-{name}`) on Streamable HTTP transport. Constraints: must not be empty, must match RFC 9110 token syntax, case-insensitively unique, only primitive types, only statically reachable from schema root.

---

### 1K. AutoGen Tools

**Source:** https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/components/tools.html

AutoGen tools are Python functions wrapped in `FunctionTool`, with JSON schema auto-generated from type annotations and docstrings.

**FunctionTool creation:**
```python
from autogen_core.tools import FunctionTool
from typing_extensions import Annotated

async def get_stock_price(ticker: str, date: Annotated[str, "Date in YYYY/MM/DD"]) -> float:
    return random.uniform(10, 200)

stock_price_tool = FunctionTool(get_stock_price, description="Get the stock price.")
```

**Tool schema output:**
```python
{'name': 'get_stock_price',
 'description': 'Get the stock price.',
 'parameters': {'type': 'object',
                'properties': {'ticker': {'description': 'ticker', 'title': 'Ticker', 'type': 'string'},
                               'date': {'description': 'Date in YYYY/MM/DD', 'title': 'Date', 'type': 'string'}},
                'required': ['ticker', 'date'],
                'additionalProperties': False},
 'strict': False}
```

**Tool fields:**
- `name`: derived from function name
- `description`: passed at construction
- `parameters`: auto-generated JSON schema from type annotations + `Annotated` descriptions
- `strict`: bool (whether schema is strict)

**Built-in tools:** `PythonCodeExecutionTool` (code execution via Docker/code executor), `LocalSearchTool`/`GlobalSearchTool` (GraphRAG), `mcp_server_tools` (MCP servers), `HttpTool` (REST APIs), `LangChainToolAdapter` (LangChain tools).

---

## 2. Skill Structure and Conventions (Field-Level Summary)

### Universal fields (all SKILL.md platforms):
| Field | Required | Description |
|-------|----------|-------------|
| `name` | Yes | 1–64 chars, lowercase + numbers + hyphens, must match directory name, no leading/trailing/consecutive hyphens |
| `description` | Yes | 1–1024 chars, must describe what AND when to use, should include discovery keywords |

### Optional fields (standard):
| Field | Required | Description |
|-------|----------|-------------|
| `license` | No | License name or reference |
| `compatibility` | No | Max 500 chars; environment requirements |
| `metadata` | No | Key-value map (string → string in standard; any type in some implementations) |
| `allowed-tools` | No | Pre-approved tools (experimental, support varies) |

### Platform-specific extensions:
- **Claude Code:** `argument-hint`, `when_to_use`, `disable-model-invocation`, `user-invocable`, `disallowed-tools`, `arguments`, `model`, `effort`, `context`, `agent`, `background`, `hooks`, `paths`, `shell`
- **Command Code:** Same extensions as Claude Code (`argument-hint`, `when_to_use`, `disable-model-invocation`, `user-invocable`, `disallowed-tools`, `arguments`, `model`, `effort`)
- **OpenAI API Skills:** No frontmatter extensions documented beyond standard; versioning via `default_version`/`latest_version`

### Naming conventions:
- **agentskills.io standard:** lowercase letters, numbers, hyphens; max 64 chars; must not start/end with hyphen; no consecutive hyphens; must match directory name
- **Claude Code best practices:** gerund form preferred (e.g., `processing-pdfs`, `analyzing-spreadsheets`); avoid reserved words "anthropic" and "claude"; avoid vague names like `helper`, `utils`, `tools`
- **CrewAI:** same as standard
- **MCP tool names:** 1–128 chars, `[A-Za-z0-9_.-]`, case-sensitive

### Storage location conventions:
- **Claude Code:** `~/.claude/skills/<name>/`, `.claude/skills/<name>/`, enterprise managed, plugin, claude.ai sync (`~/.claude/skills/synced/`)
- **Command Code:** `~/.commandcode/skills/`, `.commandcode/skills/`, `.agents/skills/` (compatibility)
- **CrewAI:** `./skills/<name>/` (project), `~/.crewai/skills/<org>/<name>/` (global cache)
- **Microsoft:** Any directory path; up to 2 levels deep
- **OpenAI API:** Uploaded as versioned bundles (POST /v1/skills) with `skill_id`

### Body content recommendations (from Anthropic best practices):
- Keep under 500 lines (Claude Code / Command Code / agentskills.io all state this)
- Move detailed reference material to separate files in `references/`
- Recommended sections: step-by-step instructions, examples (input/output pairs), common edge cases
- Avoid time-sensitive information (use "old patterns" section for deprecated approaches)
- Use consistent terminology throughout
- Write descriptions in third person
- Include concrete examples, not abstract guidance
- Use forward slashes in file paths (not Windows backslashes)

---

## 3. Skill Behavior Patterns

### 3.1 Progressive Disclosure (universal pattern)

All SKILL.md-based platforms use progressive disclosure to minimize context footprint:

| Level | When loaded | Token cost | Content |
|-------|-------------|------------|---------|
| **Metadata** | At startup / always | ~100 tokens per skill | `name` + `description` from frontmatter |
| **Instructions** | When triggered | <5000 tokens recommended | Full `SKILL.md` body |
| **Resources** | As needed | None until accessed | Bundled files in `references/`, `assets/` |
| **Scripts** | As needed | Only output enters context | Executable code in `scripts/` |

**Discovery:** Agent loads only names/descriptions at startup, scans prompt for matching requests.
**Activation:** When a task matches a skill's description, the agent reads the full `SKILL.md`.
**Execution:** Agent follows instructions, optionally executing bundled code or loading referenced files.

This pattern is explicitly mentioned by:
- agentskills.io: "Discovery → Activation → Execution" (3 stages)
- Microsoft: "Advertise → Load → Read resources → Run scripts" (4 stages)
- Claude Code: metadata always loaded, body loads on trigger, resources/scripts as needed
- Command Code: Discovery → Activation → Execution
- OpenAI API: "name, description, and path" added to prompt context before skill runs

### 3.2 Invocation / Trigger Models

**Filesystem-based (Claude Code, Command Code, Microsoft, CrewAI, OpenAI API):**
Three invocation modes (Claude Code):
1. **Exact slash invocation:** `/skill-name [args]`
2. **Inline slash reference:** Drop `/skill-name` anywhere in a longer prompt
3. **Inferred suggestion:** Agent auto-suggests when prompt matches skill description

**API-level (OpenAI API Skills):**
- Model decides whether to invoke a skill based on `name`, `description`, `path` metadata added to prompt context
- Explicit instruction: "use the `<skill name>` skill"
- Model reads full SKILL.md from the `path` when triggered

**Code-defined (OpenAI Agents SDK, LangChain, AutoGen):**
- Tools: Model decides when to call a tool based on tool schema (name, description, parameters)
- Handoffs (OpenAI Agents SDK): Represented as tools to the LLM; `transfer_to_<agent_name>` is the default tool name; model chooses among registered handoffs

### 3.3 Subagent / Background Execution

**Claude Code:** `context: fork` in frontmatter runs the skill in an isolated subagent context. The skill body becomes the prompt that drives the subagent. Options:
- `agent`: Which subagent type (`Explore`, `Plan`, `general-purpose`, or custom)
- `background`: `false` (default `true`) waits for result in the invoking turn
- `disable-model-invocation: true` + `context: fork` = only user can invoke
- A forked skill that runs in background applies edits outside session checkpoints (`/rewind` won't undo)
- `context: fork` only makes sense for skills with explicit instructions (not just guidelines)
- Skills and subagents work in two directions: skill→subagent (fork) and subagent→skill (preload via `skills` field)

**OpenAI Agents SDK:** `Agent.as_tool()` creates a tool-agent that runs in a nested run with its own turn loop, `max_turns`, approvals, and usually its own sandbox `RunConfig`. The parent orchestrator sees the entire nested run as one tool invocation. Alternatively, handoffs transfer control entirely to a specialist agent within the same run.

### 3.4 Dynamic Context Injection

**Claude Code & Command Code:** `!`command`` syntax (inline) and `!` fenced code blocks run shell commands before the skill body is sent to the agent. Output replaces the placeholder. Commands run from the project directory with `CLAUDE_SKILL_DIR`/`CLAUDE_PROJECT_DIR` (or `COMMANDCODE_*` aliases) exported to environment. Can be disabled via `disableSkillShellExecution: true` in settings.json.

**OpenAI Agents SDK:** Not a file-based feature; the sandbox capabilities handle dynamic context injection differently (skills loaded from source directories and materialized into the sandbox workspace).

### 3.5 Progress Reporting

**Claude Code:** Skill content stays in context across turns. Re-invocation with identical content adds a short note ("already loaded"); changed content appends the full body again. Auto-compaction carries invoked skills forward (first 5000 tokens each, 25000 token combined budget for re-attached skills after compaction).

**LangChain:** `runtime.stream_writer` emits real-time updates during tool execution; `stream_events()` surfaces intermediate messages and tool activity.

**OpenAI Agents SDK:** Built-in `tracing` for visualizing/debugging agentic flows; `on_stream` callback for streaming events from nested agent runs.

### 3.6 Output Handling

**OpenAI Agents SDK:**
- Function tools can return: text strings, `ToolOutputImage`, `ToolOutputFileContent`, `ToolOutputText`
- `return_direct=True` (LangChain) / `tool_use_behavior="stop_on_first_tool"` (OpenAI Agents SDK) short-circuits the loop — tool output becomes final response without further model processing
- Custom output extractors (`custom_output_extractor` in `Agent.as_tool()`) transform sub-agent output before returning to parent
- `Command` returns update agent state (LangChain pattern)

**CrewAI:** Typed outputs via Pydantic models; `format_output_for_agent()` override for custom agent-facing formatting; `ToolFailure` for declarative failure reporting.

**MCP:** Tool results can be unstructured (`content` array with text/image/audio/resource_link/embedded_resource) or structured (`structuredContent` JSON value conforming to `outputSchema`).

### 3.7 Error Handling

**OpenAI Agents SDK:** `failure_error_function` customizes timeout/error messages sent back to model; `timeout_behavior` controls timeout handling (`error_as_result`, `raise_exception`, custom).

**CrewAI:** `ToolFailure(message, code, retryable)` — strictly declarative detection; `tool_failure_policy` (`ignore`/`warn`/`raise`) with hierarchical override (tool → task → agent → crew).

**MCP:** Two error mechanisms — Protocol Errors (JSON-RPC errors, e.g., unknown tool) and Tool Execution Errors (`isError: true` in result with actionable feedback for self-correction).

**Claude Code:** Failed dynamic context injection (`!` commands) aborts the entire skill invocation; exit code 1 from search/comparison commands treated as normal result (carve-out for `grep`, `find`, `diff`, etc.); non-zero exits from other commands fail; `|| true` needed for expected non-zero exits.

### 3.8 Approval / Permission Controls

**Claude Code:** `allowed-tools` field pre-approves tools for the invocation turn (clears on next message); `disallowed-tools` removes tools from the pool; permission rules via `/permissions` (`Skill(name)` exact match, `Skill(name *)` prefix match); `disable-model-invocation` hides from model entirely.

**Microsoft Agent Framework:** All three skill tools (`load_skill`, `read_skill_resource`, `run_skill_script`) require approval by default. `ReadOnlyToolsAutoApprovalRule` auto-approves read-only tools; `AllToolsAutoApprovalRule` auto-approves all. `disable_*_approval` arguments opt individual tools out entirely.

**OpenAI API Skills:** Treat skills as privileged code; inspect before use; skills can influence planning, tool usage, and command execution.

### 3.9 Lifecycle & Discovery

**Command Code CLI:**
- `cmd skills add <owner/repo>` — install from GitHub (supports `--global`, `--force`, `--skill`, `@branch`)
- `cmd skills list [--debug]` — list installed, grouped by Project/Global
- `cmd skills remove <name>` — remove (supports `--global`, `--yes`)

**CrewAI CLI:**
- `crewai create skill <name>` — scaffold
- `crewai skill publish` — publish to org registry (reads `name`, `description`, `metadata.version`)
- `crewai skill install @org/name` — install from registry (version-pinnable with `@1.2.0`)
- `crewai skill list` — list installed (project + global cache)

**OpenAI API Skills:**
- `POST /v1/skills` — create (multipart or zip upload)
- `POST /v1/skills/{skill_id}/versions` — create new version
- `POST /v1/skills/{skill_id}` — set `default_version`

**Microsoft Agent Framework:**
- File-based: discovered from `SKILL.md` in directories (up to 2 levels deep)
- Code-defined: inline skills via decorators
- Class-based: `ClassSkill` / `AgentClassSkill<T>` subclasses
- MCP-based: discovered from MCP servers via `skill://` URI scheme
- Provider construction: convenience constructors, `from_paths()` factory, or direct source composition with decorators (aggregating, deduplicating, caching, filtering)

---

## 4. Canonical Primary Source URLs

### Agent Skills Open Standard
| Source | URL |
|--------|-----|
| Agent Skills specification | https://agentskills.io/specification |
| Agent Skills overview (what they are) | https://agentskills.io/home |
| Agent Skills GitHub repo | https://github.com/agentskills/agentskills |
| skills-ref validation tool | https://github.com/agentskills/agentskills/tree/main/skills-ref |

### Command Code
| Source | URL |
|--------|-----|
| Agent Skills docs | https://commandcode.ai/docs/skills |
| Command Code GitHub | https://github.com/CommandCodeAI/command-code |
| Agent Skills open standard | https://agentskills.ai |

### Anthropic Claude Code
| Source | URL |
|--------|-----|
| Extend Claude with skills | https://code.claude.com/docs/en/skills |
| Commands reference | https://code.claude.com/docs/en/commands |
| Anthropic skills GitHub repo | https://github.com/anthropics/skills |
| Template skill | https://github.com/anthropics/skills/tree/main/template |
| spec/ directory | https://github.com/anthropics/skills/tree/main/spec |

### Anthropic Claude API / Platform
| Source | URL |
|--------|-----|
| Agent Skills overview | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview |
| Agent Skills quickstart (API) | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/quickstart |
| Skill authoring best practices | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices |
| Skills for enterprise | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/enterprise |
| Skills API guide | https://platform.claude.com/docs/en/build-with-claude/skills-guide |
| Create a skill (API) | https://platform.claude.com/docs/en/api/skills/create-skill |
| Skills cookbook | https://platform.claude.com/cookbook/skills-notebooks-01-skills-introduction |
| Skills API reference | https://docs.claude.com/en/api/skills-guide |
| Engineering blog: Equipping agents | https://anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills |

### OpenAI
| Source | URL |
|--------|-----|
| OpenAI Agents SDK (homepage) | https://openai.github.io/openai-agents-python/ |
| Tools (function tools, agents as tools) | https://openai.github.io/openai-agents-python/tools/ |
| Handoffs | https://openai.github.io/openai-agents-python/handoffs/ |
| Agents (configuration) | https://openai.github.io/openai-agents-python/agents/ |
| Agent orchestration (multi-agent) | https://openai.github.io/openai-agents-python/multi_agent/ |
| Sandbox agents guide | https://openai.github.io/openai-agents-python/sandbox/guide/ |
| OpenAI API Skills guide | https://developers.openai.com/api/docs/guides/tools-skills |
| OpenAI API skills reference | https://platform.openai.com/docs/guides/tools-skills |
| OpenAI Agents SDK GitHub | https://github.com/openai/openai-agents-python |

### Microsoft AutoGen / Agent Framework
| Source | URL |
|--------|-----|
| Agent Skills (Microsoft Learn) | https://learn.microsoft.com/en-us/agent-framework/agents/skills |
| Agent Framework homepage | https://learn.microsoft.com/en-us/agent-framework/ |
| AutoGen (stable docs) | https://microsoft.github.io/autogen/stable/ |
| AutoGen tools | https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/components/tools.html |
| Microsoft Agent Framework GitHub | https://github.com/microsoft/agent-framework |
| AutoGen (legacy) GitHub | https://github.com/microsoft/autogen |
| Agent Framework blog post | https://devblogs.microsoft.com/foundry/introducing-microsoft-agent-framework-the-open-source-engine-for-agentic-ai-apps/ |

### LangChain
| Source | URL |
|--------|-----|
| Tools | https://docs.langchain.com/oss/python/langchain/tools |
| Agents | https://docs.langchain.com/oss/python/langchain/agents |
| Multi-agent skills | https://docs.langchain.com/oss/python/langchain/multi-agent/skills |
| LangChain docs repo | https://github.com/langchain-ai/docs |
| LangChain skills repo | https://github.com/langchain-ai/langchain-skills |
| Deep Agents (skills middleware) | https://docs.langchain.com/oss/python/deepagents |
| Tool calling reference | https://reference.langchain.com/python/langchain/tools |

### CrewAI
| Source | URL |
|--------|-----|
| Skills concepts | https://docs.crewai.com/en/concepts/skills |
| Tools concepts | https://docs.crewai.com/en/concepts/tools |
| CrewAI docs homepage | https://docs.crewai.com/ |
| CrewAI GitHub | https://github.com/crewAIInc/crewAI |
| CrewAI tools repo | https://github.com/crewAIInc/crewai-tools |

### Model Context Protocol (MCP)
| Source | URL |
|--------|-----|
| Tools specification | https://modelcontextprotocol.io/specification/draft/server/tools |
| MCP specification (latest) | https://modelcontextprotocol.io/specification/2025-03-26 |
| MCP specification (2026-07-28) | https://modelcontextprotocol.io/specification/2026-07-28 |
| MCP GitHub repo | https://github.com/modelcontextprotocol/modelcontextprotocol |
| MCP TypeScript SDK v2 | https://ts.sdk.modelcontextprotocol.io/v2/ |
| MCP blog | https://blog.modelcontextprotocol.io/ |

---

## 5. Common Patterns and Key Differences

### Common Patterns (convergent evolution)

| Pattern | Platforms | Source |
|---------|-----------|--------|
| **Progressive disclosure** | agentskills.io standard, Claude Code, Command Code, Microsoft, CrewAI, OpenAI API | All SKILL.md platforms |
| **`SKILL.md` with YAML frontmatter** | agentskills.io standard, Claude Code, Command Code, Microsoft, CrewAI, OpenAI API | All SKILL.md platforms |
| **Name + description for discovery** | Universal across SKILL.md platforms | agentskills.io spec |
| **Optional `scripts/`, `references/`, `assets/` dirs** | agentskills.io standard, Claude Code, Command Code, Microsoft, CrewAI | agentskills.io spec |
| **Name must match directory** | agentskills.io, Claude Code, Command Code, CrewAI | agentskills.io spec |
| **Keep SKILL.md under 500 lines** | Claude Code, Command Code, agentskills.io | Both docs |
| **Three invocation modes** (exact, inline, inferred) | Claude Code, Command Code | Claude Code, Command Code docs |
| **Security: audit before use** | Claude Code, OpenAI API, Microsoft | All three docs |

### Key Differences

#### A. Manifest format: SKILL.md vs. code objects

| Category | SKILL.md filesystem manifest | Code-level tool objects |
|----------|------------------------------|------------------------|
| **Platforms** | Claude Code, Command Code, Microsoft Agent Framework, CrewAI, OpenAI API Skills, Anthropic API | OpenAI Agents SDK, LangChain, AutoGen, CrewAI (tools) |
| **Format** | YAML frontmatter + markdown body in a file | Python class/function/decorator |
| **Distribution** | Filesystem, git, plugin, package registry, upload API | Python package, source code |
| **Schema** | Text-based, human-readable, no compile step | Type-annotated Python, auto-schemas via Pydantic/inspect |
| **Validation** | `skills-ref validate`, frontmatter parsing | Pydantic validation at runtime |

#### B. Discovery and loading mechanism

| Aspect | Claude Code / Command Code | Microsoft Agent Framework | OpenAI API Skills | CrewAI | OpenAI Agents SDK |
|--------|---------------------------|--------------------------|-------------------|--------|-------------------|
| **Discovery** | Filesystem walk at startup | `GetSkillsAsync()` per source | `skills` array in prompt context | Directory scan / `activate_skill()` | Model decides from tool list |
| **Loading** | `cat`/Read SKILL.md on trigger | `load_skill` tool | Model reads from `path` | `load_skill`/`activate_skill()` | Tools always available |
| **Progressive disclosure** | Yes (metadata → body → resources) | Yes (advertise → load → read → run) | Yes (name+description → full body) | Yes (discovery → activation → resources) | N/A (tools always registered) |
| **Caching** | Live file change detection | `CachingSkillsSource` with TTL | N/A (one-shot container) | `disable_caching` option | N/A |

#### C. Invocation and delegation

| Aspect | SKILL.md platforms | OpenAI Agents SDK | LangChain |
|--------|-------------------|-------------------|-----------|
| **Delegation** | `context: fork` (subagent) | `Agent.as_tool()` / `handoff()` | `SubAgentMiddleware` / subagents |
| **Auto-invocation** | Description matching against prompt | Model picks from tool list | Model picks from tool list |
| **Manual invocation** | `/skill-name` slash command | Tool call in conversation | Tool call in conversation |
| **Argument passing** | `/skill-name <args>` → `$ARGUMENTS`, `$N`, `$name` | Tool parameters (JSON schema) | Tool parameters |
| **Background execution** | `background: false` option (Claude Code) | Background tasks (SDK) | Subagent in background |
| **Approval gates** | `disable-model-invocation: true` | `needs_approval` on `as_tool()` | `HumanInTheLoopMiddleware` | `disable-model-invocation` equivalent |

#### D. Runtime environment constraints

| Platform | Network access | Package installation | Shell execution |
|----------|----------------|---------------------|-----------------|
| **Claude Code** | Full (user's machine) | Discouraged (local only) | Via Bash tool |
| **Claude API** | No | No (pre-configured deps only) | Sandboxed container |
| **claude.ai** | Varies by user/admin settings | Yes (npm, PyPI, GitHub) | Sandboxed |
| **OpenAI API hosted shell** | No (container) | No | Sandboxed container |
| **OpenAI API local shell** | Depends on user's machine | Depends on user's machine | Local process |
| **Microsoft Agent Framework** | Depends on execution env | Depends on execution env | Via `SubprocessScriptRunner` (demo only — needs sandboxing for production) |
| **CrewAI** | Full (user's machine) | Full | Via Python/shell |
| **OpenAI Agents SDK** | Via hosted/local tools | N/A (tools are code) | Via `ShellTool` |

#### E. Versioning and distribution

| Platform | Versioning | Distribution mechanism | Scope |
|----------|-----------|----------------------|-------|
| **Claude Code** | No explicit versioning (filesystem) | Filesystem, plugins, `.claude/commands/` | Personal/project/enterprise |
| **Command Code** | No explicit versioning (filesystem) | Filesystem, `cmd skills add <owner/repo>` | User/project/global |
| **Microsoft** | No frontmatter versioning field | Filesystem dirs, code, MCP | App-defined |
| **CrewAI** | `metadata.version` in frontmatter | `crewai skill publish` (org registry), `@org/name` refs | Organization-scoped |
| **OpenAI API** | `default_version`, `latest_version`, `version` in `skill_reference` | Upload API (POST /v1/skills), zip/multipart | Workspace-wide |
| **OpenAI Agents SDK** | No skill versioning | Code packages | Application-defined |

#### F. What "skills" means vs. "tools"

- **SKILL.md platforms (Claude Code, Command Code, Microsoft, CrewAI):** Skills = instructions/expertise injected into context. Distinct from tools (callable functions). CrewAI explicitly states: "Skills are NOT tools."
- **OpenAI API Skills:** Skills bundle both instructions AND code (scripts). The model reads SKILL.md for instructions and executes bundled scripts.
- **OpenAI Agents SDK & LangChain & AutoGen:** No "skills" concept in the SKILL.md sense. They have **tools** (callable functions with JSON schema) and **agents** (LLMs with instructions + tools). Delegation = handoffs (OpenAI) or subagents (LangChain).
- **LangChain Deep Agents:** Has a `SkillsMiddleware` that implements the progressive-skills pattern using a `load_skill` tool — bridging the gap between SKILL.md-style skills and code tools.
- **Microsoft Agent Framework:** Implements the SKILL.md standard with a four-stage progressive disclosure using `load_skill`, `read_skill_resource`, `run_skill_script` tools — the standard *implemented as tools* within an agent framework.

---

## 6. Concrete Schema Examples from Real Platforms

### Example 1: Minimal SKILL.md (agentskills.io standard)
```yaml
---
name: pdf-processing
description: Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
---
```

### Example 2: Full Claude Code SKILL.md with extensions
```yaml
---
name: deploy
description: Deploy the application to production
disable-model-invocation: true
allowed-tools: Bash(git add *) Bash(git commit *) Bash(git status *)
context: fork
agent: general-purpose
background: false
model: inherit
effort: high
hooks:
  - event: PostToolUse
    command: notify.sh "deployment complete"
paths: src/**,!.test.*
---
Deploy $ARGUMENTS to production:
1. Run the test suite
2. Build the application
3. Push to the deployment target
4. Verify the deployment succeeded
```

### Example 3: OpenAI Agents SDK Agent with tools + handoffs (code-based)
```python
from agents import Agent, handoff
from agents.decorators import tool

@tool
def get_weather(city: str) -> str:
    """Returns weather info for the specified city."""
    return f"The weather in {city} is sunny"

billing_agent = Agent(name="Billing agent")
refund_agent = Agent(name="Refund agent")

triage_agent = Agent(
    name="Triage agent",
    instructions="Help the user. If they ask about billing, hand off to billing. If refunds, hand off to refund.",
    tools=[get_weather],
    handoffs=[billing_agent, handoff(refund_agent)],
)
```

### Example 4: LangChain tool with runtime context
```python
from langchain.tools import tool, ToolRuntime

@tool
def get_account_info(runtime: ToolRuntime) -> str:
    """Get the current user's account information."""
    user_id = runtime.context.user_id
    user = USER_DATABASE[user_id]
    return f"Account holder: {user['name']}, Type: {user['account_type']}"

agent = create_agent(
    model="openai:gpt-5.5",
    tools=[get_account_info],
    context_schema=UserContext,  # user_id: str
    system_prompt="You are a financial assistant.",
)
```

### Example 5: Microsoft Agent Framework code-defined skill (Python)
```python
from agent_framework import InlineSkill, SkillFrontmatter

unit_converter_skill = InlineSkill(
    frontmatter=SkillFrontmatter(
        name="unit-converter",
        description="Convert between common units using a multiplication factor. Use when asked to convert miles, kilometers, pounds, or kilograms.",
    ),
    instructions="Use this skill when the user asks to convert between units. Review the conversion-table resource, then use the convert script.",
)

@unit_converter_skill.resource(name="conversion-table")
def get_conversion_table() -> str:
    """Lookup table of multiplication factors."""
    return "| From | To | Factor |\n| miles | km | 1.60934 |"

@unit_converter_skill.script(name="convert")
def convert_units(value: float, factor: float) -> str:
    """Convert a value using a multiplication factor."""
    return json.dumps({"value": value, "factor": factor, "result": value * factor})
```

### Example 6: MCP tool definition (JSON over JSON-RPC)
```json
{
  "name": "get_weather",
  "title": "Weather Information Provider",
  "description": "Get current weather information for a location",
  "inputSchema": {
    "type": "object",
    "properties": {
      "location": {
        "type": "string",
        "description": "City name or zip code"
      }
    },
    "required": ["location"]
  },
  "icons": [{"src": "https://example.com/weather-icon.png", "mimeType": "image/png", "sizes": ["48x48"]}],
  "annotations": {"title": "Weather lookup tool"}
}
```

### Example 7: CrewAI BaseTool subclass
```python
from crewai.tools import BaseTool
from pydantic import BaseModel, Field

class MyToolInput(BaseModel):
    argument: str = Field(..., description="Description of the argument.")

class MyCustomTool(BaseTool):
    name: str = "Name of my tool"
    description: str = "What this tool does."
    args_schema: Type[BaseModel] = MyToolInput
    def _run(self, argument: str) -> str:
        return "Tool's result"
```

### Example 8: OpenAI API Skills attachment (hosted shell)
```json
{
  "model": "gpt-5.6",
  "tools": [{
    "type": "shell",
    "environment": {
      "type": "container_auto",
      "skills": [
        {"type": "skill_reference", "skill_id": "openai-spreadsheets", "version": "latest"}
      ]
    }
  }],
  "input": "Use the skills to summarize CSV files in this repo."
}
```

### Example 9: Command Code full skill directory
```
.code-review/
├── SKILL.md                    # Required: frontmatter + instructions
├── scripts/                    # Optional: executable code
│   ├── process.py
│   └── validate.sh
├── references/                 # Optional: documentation
│   ├── API_REFERENCE.md
│   └── EXAMPLES.md
└── assets/                     # Optional: templates, resources
    ├── template.json
    └── schema.sql
```

### Example 10: Microsoft Agent Framework file-based skill with progressive disclosure
```
expense-report/
├── SKILL.md                         # Required: frontmatter + instructions
├── scripts/
│   └── validate.py                  # Executable code
├── references/
│   └── POLICY_FAQ.md                # Reference loaded on demand
└── assets/
    └── expense-report-template.md   # Static resource
```
Agent calls `load_skill("expense-report")` → reads SKILL.md → calls `read_skill_resource` for POLICY_FAQ.md when needed → calls `run_skill_script("validate")` when needed.

---

## Conclusion

The "skill" concept has crystallized around two distinct paradigms:

1. **The Agent Skills open standard (SKILL.md manifest)** — originated by Anthropic and adopted by Command Code, Claude Code, Microsoft Agent Framework, OpenAI (API Skills), and CrewAI. This is a filesystem-based, YAML-frontmatter + markdown format with progressive disclosure, designed for portability and human authoring. It includes a standard directory layout (`SKILL.md`, `scripts/`, `references/`, `assets/`), a core field set (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`), and optional platform extensions for invocation control, subagent delegation, and dynamic context injection.

2. **Code-level tools and handoffs** — used by OpenAI Agents SDK, LangChain, and AutoGen. These define capabilities as Python functions/classes with JSON Schema parameters, registered at agent construction time. Delegation happens via handoffs (OpenAI) or subagents (LangChain). LangChain's Deep Agents bridges the gap with a `SkillsMiddleware` that implements progressive disclosure of SKILL.md-style skills through a `load_skill` tool. MCP provides a protocol-level tool definition (JSON Schema over JSON-RPC) that is consumed by all platforms as a transport layer.

The convergence on `SKILL.md` + progressive disclosure + the agentskills.io standard shows the ecosystem is standardizing on a portable, filesystem-first format for packaging domain expertise, while code-level tool definitions remain the approach for programmatic tool registration within agent frameworks.
