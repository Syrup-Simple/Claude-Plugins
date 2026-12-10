---
name: search
description: "Use when the user wants to find agents in the awesome-claude-code-subagents catalog by name, category or capability, read from the live catalog."
license: "MIT"
compatibility: "claude.ai chat edition of the Claude Code skill `search`: reads the live catalog on GitHub instead of a local cache, and needs web fetch."
metadata:
  source: "VoltAgent/awesome-claude-code-subagents (chat edition by Syrup-Simple)"
  format: v2
---

# Subagent catalog: search (chat edition)

Finds agents in the [awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents) catalog by name, description or category. The Claude Code version searches a local cache; in chat this edition reads the catalog's README from GitHub each time.

## When invoked

1. Take the search terms from the user's message. If there are none, ask what kind of agent they need.
2. Fetch the catalog: `https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/README.md`.
3. If the fetch fails, say so and give the catalog link. Don't list or describe catalog agents from memory, not even as labelled guesses. You may still name role skills in this skill bank that cover the topic (see Related skills).

## Reading the catalog

- Categories are headings like `### [03. Infrastructure](categories/03-infrastructure/)`.
- Each agent is a line like `- [**kubernetes-specialist**](categories/03-infrastructure/kubernetes-specialist.md) - Container orchestration master`.
- An agent's page is `https://github.com/VoltAgent/awesome-claude-code-subagents/blob/main/` plus its path.

## Matching

- Match case-insensitively against agent names, descriptions and category names.
- Try close variants too: `k8s` and `kubernetes`, `py` and `python`, singular and plural.
- A query that matches a category name returns every agent in that category.

## Workflow

1. Fetch and search the README as above.
2. Show the matches as a table, linking each name to its page:
   ```
   | Agent | Category | Description |
   |---|---|---|
   | [kubernetes-specialist](https://github.com/.../kubernetes-specialist.md) | Infrastructure | Container orchestration master |
   ```
3. **No matches:** suggest related terms, or the `list` skill to browse everything.
4. **More than about 15 matches:** show the closest ones and ask the user to narrow the search.
5. End with the next step: the `fetch` skill reads an agent's full definition.

## Final report

Say what you searched for, how many agents matched, and that the results come from the catalog as fetched just now.

## Related skills

- **list** to browse the whole catalog.
- **fetch** to read an agent's full definition and use it here.
- **agent-installer** for the steps to install an agent in Claude Code.
- If a match is already a role skill in this skill bank (for example `kubernetes-specialist`), say so: the user can use that skill directly in chat.
