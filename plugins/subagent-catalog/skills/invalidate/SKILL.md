---
name: invalidate
description: "Invalidate the subagent-catalog cache. Use when results seem stale or user explicitly asks to refresh or clear cache."
license: "MIT"
compatibility: "Claude Code only: reads and writes subagent files under ~/.claude and runs shell commands."
metadata:
  source: "VoltAgent/awesome-claude-code-subagents"
  format: v2
---

# Subagent Catalog - Invalidate

Force-refresh the cached catalog by deleting the local cache file. The next `search` or `fetch` call will pull fresh data from the repository.

## Check current facts first

Versions, defaults, deprecations and recommended tools in this field change often. Before naming specific versions, APIs, prices, laws or tools, check the current official documentation or release notes (web search or fetch, where available) and prefer what you find over what is written here. If you can't check, say which recommendations may be out of date.

## Input: $ARGUMENTS

No arguments required. Optional: pass `--fetch` to immediately refresh after invalidation.

## Instructions

### Step 1: Source config

```bash
source ~/.claude/commands/subagent-catalog/config.sh
```

**If `config.sh` is missing** (this plugin doesn't ship it), say so. Without it there is no known cache file, so don't guess a path or delete anything: the fallback in `search`, `list` and `fetch` reads the live catalog each time, so there is nothing to clear. With `--fetch`, check the catalog is reachable: `curl -fsSL https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/README.md` (or a web fetch tool). Each agent is listed there as `- [**name**](categories/<category>/<name>.md) - description`.

**If you can't fetch at all** (no shell or network), say so in the first line. Never report a refresh that didn't happen, and never invent catalog entries.

### Step 2: Invalidate (and optionally refresh)

**Invalidate only** (default):

```bash
subagent_catalog_invalidate_cache
```

**Invalidate and refresh** (if `$ARGUMENTS` contains `--fetch` or user explicitly asks to refresh):

```bash
subagent_catalog_invalidate_cache
subagent_catalog_refresh_cache
```

### Step 3: Confirm

Report the result:
- If invalidated only: "cache invalidated. next search/fetch will pull fresh data."
- If refreshed: "cache invalidated and refreshed with latest catalog."

### When to use

- After the upstream repo has been updated with new subagents
- If you suspect the cache is corrupted
- To troubleshoot stale results

## Final report

When the work is done, summarize what was done, what was checked and how, and what is still open. Report only numbers you actually measured or were given; never invent metrics, percentages or savings.
