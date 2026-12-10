---
name: list
description: "Use when the user wants to see everything in the awesome-claude-code-subagents catalog: every category and the agents in it, read from the live catalog."
license: "MIT"
compatibility: "claude.ai chat edition of the Claude Code skill `list`: reads the live catalog on GitHub instead of a local cache, and needs web fetch."
metadata:
  source: "VoltAgent/awesome-claude-code-subagents (chat edition by Syrup-Simple)"
  format: v2
---

# Subagent catalog: list (chat edition)

Shows every category and agent in the [awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents) catalog. The Claude Code version reads a local cache under `~/.claude`. In chat there is no cache, so this edition reads the catalog's README straight from GitHub each time.

## When invoked

1. Check the conversation for what the user is after: the whole catalog, or one category.
2. Fetch the catalog: `https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/README.md`.
3. If the fetch fails, say so, and give the user the catalog link to open themselves. Don't list agents from memory.

## Reading the catalog

- Categories are headings like `### [01. Core Development](categories/01-core-development/)`.
- Each agent is a line like `- [**api-designer**](categories/01-core-development/api-designer.md) - REST and GraphQL API architect`.
- Count categories and agents from what you fetched; the catalog changes, so never use a remembered count.

## Workflow

1. Fetch the README as above.
2. For each category, list its agent names on one line, comma-separated:
   ```
   ### 01. Core Development
   api-designer, backend-developer, frontend-developer, ...
   ```
3. If the user asked about one category, show that category's agents with their one-line descriptions instead.
4. End with what they can do next: the `search` skill to filter by keyword, and the `fetch` skill to read an agent's full definition.

## Final report

Say how many categories and agents the catalog has today (counted from the fetched README) and when you fetched it. If you showed only one category, say which.

## Related skills

- **search** to find agents by keyword.
- **fetch** to read an agent's full definition and use it here.
- **agent-installer** for the steps to install an agent in Claude Code.
- Many of these agents are already role skills in this skill bank, for example `python-pro` or `security-auditor`. When a listed agent matches one, say so: the user can use that skill directly in chat.
