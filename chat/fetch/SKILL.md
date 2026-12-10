---
name: fetch
description: "Use when the user wants to get, view or use a specific agent from the awesome-claude-code-subagents catalog: shows its full definition and lets it guide the work in this conversation."
license: "MIT"
compatibility: "claude.ai chat edition of the Claude Code skill `fetch`: reads the agent from GitHub and can follow it in this conversation, but can't save it under ~/.claude or run it as a subagent. Needs web fetch."
metadata:
  source: "VoltAgent/awesome-claude-code-subagents (chat edition by Syrup-Simple)"
  format: v2
---

# Subagent catalog: fetch (chat edition)

Gets the full definition of one agent from the [awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents) catalog. In Claude Code, the original saves the agent to `~/.claude/agents/` and can run it as a subagent. Chat can do neither, so this edition shows the definition and offers what chat can do with it.

## When invoked

1. Take the agent's name, path or GitHub link from the user's message.
2. Fetch the catalog: `https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/README.md`.
3. If the fetch fails, say so and give the catalog link. Don't reconstruct an agent from memory.

## Finding the agent

- Each agent is listed as `- [**name**](categories/<category>/<name>.md) - description`. Match the name case-insensitively and read its path.
- The raw file is `https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/` plus that path.
- If the user gave a GitHub link, change `github.com/.../blob/main/` to `raw.githubusercontent.com/.../main/`.

| Problem | What to do |
|---|---|
| No match | Suggest the `search` skill with part of the name. |
| Several matches | List them and ask which one. |
| Fetch fails | Say so and give the agent's GitHub link. |

## Workflow

1. Find the agent and fetch its raw file.
2. Show its name, category and description from the frontmatter, then the full definition. Keep the text exactly as fetched.
3. Offer what chat can do with it:
   - **Use it here:** follow the agent's instructions as a role for the user's current task in this conversation. Ignore its `tools` and `model` lines, which only mean something in Claude Code.
   - **Take it to Claude Code:** give the file, and tell the user to save it as `~/.claude/agents/<name>.md` (all projects) or `.claude/agents/<name>.md` (one project). Where file creation is available, offer the file as a download.
4. Never say the agent was saved or installed. The user does that step.

## Final report

Say which agent you fetched and from which link, and what the user chose to do with it. Mention any step left for them, such as saving the file.

## Related skills

- **search** and **list** to find an agent first.
- **agent-installer** for full install steps, including uninstalling.
- If the agent is already a role skill in this skill bank (for example `code-reviewer`), say so. That skill is the reviewed version and works directly in chat.
