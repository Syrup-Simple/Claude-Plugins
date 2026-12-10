---
name: invalidate
description: "Use when subagent-catalog results seem stale or the user asks to refresh the catalog: re-reads the live catalog and ignores earlier results."
license: "MIT"
compatibility: "claude.ai chat edition of the Claude Code skill `invalidate`: chat keeps no cache file, so it re-reads the catalog from GitHub instead. Needs web fetch."
metadata:
  source: "VoltAgent/awesome-claude-code-subagents (chat edition by Syrup-Simple)"
  format: v2
---

# Subagent catalog: refresh (chat edition)

In Claude Code, `invalidate` deletes the catalog's cache file so the next search pulls fresh data. Chat keeps no cache file. The only stale data here is catalog results shown earlier in this conversation, so this edition re-reads the catalog and stops relying on those results.

## When invoked

1. Note which catalog results were shown earlier in this conversation, if any.
2. Fetch the catalog again: `https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/README.md`.
3. If the fetch fails, say so: the earlier results can't be confirmed and may be out of date.

## Workflow

1. Fetch the README fresh.
2. If earlier results were shown, compare them with the new ones. Report agents added, removed or renamed, and changed descriptions.
3. From now on, answer catalog questions only from this fresh copy.
4. If the user only asked to refresh, confirm it in one line: "Catalog re-read from GitHub just now; later searches use this copy."

## Final report

Say when the catalog was fetched, and what changed since the earlier results, or that nothing did.

## Related skills

- **search**, **list** and **fetch**, which read the catalog.
- **agent-installer** for install steps.
