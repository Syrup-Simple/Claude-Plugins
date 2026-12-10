---
name: search
description: "Search the awesome-claude-code-subagents catalog. Use when user wants to find, discover, or browse available subagents by name, category, or capability."
license: "MIT"
compatibility: "Claude Code only: reads and writes subagent files under ~/.claude and runs shell commands."
metadata:
  source: "VoltAgent/awesome-claude-code-subagents"
  format: v2
---

# Subagent Catalog - Search

Find agents by name, description, or category.

## Check current facts first

Versions, defaults, deprecations and recommended tools in this field change often. Before naming specific versions, APIs, prices, laws or tools, check the current official documentation or release notes (web search or fetch, where available) and prefer what you find over what is written here. If you can't check, say which recommendations may be out of date.

## Input: $ARGUMENTS

## Example output

```
## Results for "kubernetes"

| Agent | Description |
|-------|-------------|
| [kubernetes-specialist](https://github.com/VoltAgent/awesome-claude-code-subagents/blob/main/categories/03-infrastructure/kubernetes-specialist.md) | Container orchestration master |
| [devops-engineer](https://github.com/VoltAgent/awesome-claude-code-subagents/blob/main/categories/03-infrastructure/devops-engineer.md) | CI/CD and automation expert |

→ use `/subagent-catalog:fetch <name>` to get full definition
```

## Instructions

### Step 1: Get catalog

```bash
source ~/.claude/commands/subagent-catalog/config.sh
subagent_catalog_ensure_cache
cat "$SUBAGENT_CATALOG_CACHE_FILE"
```

**If `config.sh` is missing** (this plugin doesn't ship it), say so and read the catalog directly: `curl -fsSL https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/README.md` (or a web fetch tool). Each agent is listed as `- [**name**](categories/<category>/<name>.md) - description`; the GitHub link is `https://github.com/VoltAgent/awesome-claude-code-subagents/blob/main/` plus that path.

**If you can't fetch at all** (no shell or network), say so in the first line and give the catalog link. Never invent catalog entries: name an agent only if you have seen it in the fetched README, and don't list likely agents from memory, not even as labelled guesses.

### Step 2: Match and return

Search the catalog content for matches (case-insensitive substring):
- agent names
- descriptions
- category names

Format each match as a table row with GitHub link.

### Step 3: Handle edge cases

- **no results**: suggest related terms or `/subagent-catalog:list`
- **too many results**: ask user to narrow the query
- **category match**: show all agents in that category

## Query examples

| query | matches |
|-------|---------|
| `kubernetes` | kubernetes-specialist, devops-engineer |
| `security` | security-engineer, security-auditor, penetration-tester |
| `python` | python-pro, django-developer |
| `review` | code-reviewer, architect-reviewer |
| `infrastructure` | entire category 03 |

## Final report

When the work is done, summarize what was done, what was checked and how, and what is still open. Report only numbers you actually measured or were given; never invent metrics, percentages or savings.
