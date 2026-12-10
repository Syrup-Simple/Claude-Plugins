---
name: list
description: "List all categories and agents in the subagent catalog. Use when user wants to see everything available or browse the full catalog."
license: "MIT"
compatibility: "Claude Code only: reads and writes subagent files under ~/.claude and runs shell commands."
metadata:
  source: "VoltAgent/awesome-claude-code-subagents"
  format: v2
---

# Subagent Catalog - List

Browse all available categories and agents from the awesome-claude-code-subagents catalog.

## Check current facts first

Versions, defaults, deprecations and recommended tools in this field change often. Before naming specific versions, APIs, prices, laws or tools, check the current official documentation or release notes (web search or fetch, where available) and prefer what you find over what is written here. If you can't check, say which recommendations may be out of date.

## Input: $ARGUMENTS

No arguments required.

## Instructions

### Step 1: Ensure cache is fresh

```bash
source ~/.claude/commands/subagent-catalog/config.sh
subagent_catalog_ensure_cache
```

### Step 2: Extract and display categories

Parse the catalog and display all categories with their agents:

```bash
# extract category headers and agent entries
grep -E "^### \[|^\- \[\*\*" "$SUBAGENT_CATALOG_CACHE_FILE"
```

**If `config.sh` is missing** (this plugin doesn't ship it), say so and read the catalog directly: `curl -fsSL https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/README.md` (or a web fetch tool), then apply the same `grep`. Each agent is listed as `- [**name**](categories/<category>/<name>.md) - description`.

**If you can't fetch at all** (no shell or network), say so in the first line and give the catalog link for the user to open: https://github.com/VoltAgent/awesome-claude-code-subagents. Never invent catalog entries or categories: list only what you have seen in the fetched README. The example below shows the layout, not the current contents.

### Step 3: Format output

Display as a scannable list:

```
## Subagent Catalog

### 01. Core Development
api-designer, backend-developer, frontend-developer, fullstack-developer, ...

### 02. Language Specialists
typescript-pro, python-pro, rust-engineer, golang-pro, ...

### 03. Infrastructure
cloud-architect, devops-engineer, kubernetes-specialist, terraform-engineer, ...

[...continue for all 10 categories...]
```

### Tips

- use `/subagent-catalog:search <query>` to filter by keyword
- use `/subagent-catalog:fetch <name>` to get full definition

## Final report

When the work is done, summarize what was done, what was checked and how, and what is still open. Report only numbers you actually measured or were given; never invent metrics, percentages or savings.
