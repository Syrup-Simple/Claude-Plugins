# Claude Plugins

Reviewed, fact-checked skills for Claude, packaged as Claude Code plugins.
Each skill also works in claude.ai chat: it uses project files and shell
commands in Claude Code, and works from pasted code and attachments in chat.

## Install in Claude Code

```
/plugin marketplace add Syrup-Simple/Claude-Plugins
/plugin install <plugin>@syrup-simple-skills
```

For example `/plugin install book-frameworks@syrup-simple-skills`.

## Use in claude.ai

Zip a skill's folder (the folder that holds its `SKILL.md`) and upload it in
claude.ai's Skills settings. Skills that need Claude Code's
tools have a chat edition in [`chat/`](chat/); upload that one instead.

## Plugins (190 skills)

| Plugin | Skills | What it covers |
|---|---|---|
| `book-frameworks` | 41 | Frameworks from business, design and software books. |
| `dev-tools` | 5 | d3.js, ffmpeg, ffuf, iOS Simulator, and network/IT skills. |
| `business-product` | 12 | Business, product and project roles: analysts, product and project managers, marketing, sales, legal and compliance. |
| `core-development` | 11 | Core development roles: frontend, backend, full-stack, mobile, API, GraphQL, microservices and design hand-off. |
| `data-ai` | 12 | Data and AI roles: data engineering, analysis and science, ML and MLOps, LLM architecture, NLP and prompt engineering. |
| `developer-experience` | 14 | Developer-experience roles: build, tooling, CLI, documentation, refactoring, dependency and git workflow. |
| `infrastructure` | 15 | Infrastructure roles: cloud, DevOps, Kubernetes, Terraform, networking, SRE, security engineering and Windows/Azure admin. |
| `language-specialists` | 30 | Language and framework specialists, from Python, TypeScript, Go and Rust to Rails, Django, Spring and .NET. |
| `meta-orchestration` | 11 | Coordination roles for multi-step and multi-agent work; best in Claude Code. |
| `quality-security` | 15 | Quality and security roles: code review, testing, QA, accessibility, debugging, audits and penetration testing. |
| `research-analysis` | 8 | Research roles: market, competitive, trend, data and scientific-literature research. |
| `specialized-domains` | 12 | Specialized domains: fintech, payments, blockchain, healthcare admin, IoT, embedded, games and more. |
| `subagent-catalog` | 4 | Claude Code only: browse and fetch subagents from the VoltAgent catalog. |

Chat editions: `agent-installer`, `fetch`, `invalidate`, `ios-simulator-skill`, `list`, `search`.

## Credits and license

MIT, see [LICENSE](LICENSE). Many skills are adapted from MIT-licensed
projects; see [CREDITS.md](CREDITS.md).
