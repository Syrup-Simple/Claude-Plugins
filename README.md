# Claude Plugins

Reviewed, fact-checked skills for Claude, packaged as Claude Code plugins.
Each skill also works in claude.ai chat: it uses project files and shell
commands in Claude Code, and works from pasted code and attachments in chat.

## Which to use

- **Claude Code** (terminal, IDE, or the Code tab of the desktop app): install the plugins below.
- **claude.ai chat**: upload the `.skill` files from the downloads below. Chat uses the skills
  uploaded to your account, so upload them even if you also installed the plugins.

## Install in Claude Code

```
/plugin marketplace add Syrup-Simple/Claude-Plugins
/plugin install <plugin>@syrup-simple-skills
```

For example `/plugin install book-frameworks@syrup-simple-skills`.

## Download for claude.ai

Every skill is ready to upload as a `.skill` file. Download them all at once:

- **[All skills](downloads/all-skills.zip)** (195 `.skill` files in one zip)
- Or one plugin's skills: [book-frameworks](downloads/book-frameworks.zip), [dev-tools](downloads/dev-tools.zip), [business-product](downloads/business-product.zip), [core-development](downloads/core-development.zip), [data-ai](downloads/data-ai.zip), [developer-experience](downloads/developer-experience.zip), [infrastructure](downloads/infrastructure.zip), [language-specialists](downloads/language-specialists.zip), [meta-orchestration](downloads/meta-orchestration.zip), [quality-security](downloads/quality-security.zip), [research-analysis](downloads/research-analysis.zip), [specialized-domains](downloads/specialized-domains.zip), [subagent-catalog](downloads/subagent-catalog.zip).

Unzip the download, then upload each `.skill` file in claude.ai's Skills settings.
The files in the zips already use the chat editions where a skill has one, so they
work in claude.ai chat without Claude Code's tools.

## Plugins (195 skills)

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
| `research-analysis` | 13 | Research roles: market, competitive, trend, data and scientific-literature research, plus primary-source research, source packs, literature reviews, academic writing and staged research reports, each tagging sources by tier with bias flags. |
| `specialized-domains` | 12 | Specialized domains: fintech, payments, blockchain, healthcare admin, IoT, embedded, games and more. |
| `subagent-catalog` | 4 | Claude Code only: browse and fetch subagents from the VoltAgent catalog. |

Chat editions: `agent-installer`, `fetch`, `invalidate`, `ios-simulator-skill`, `list`, `search`.

## Credits and license

MIT, see [LICENSE](LICENSE). Many skills are adapted from MIT-licensed
projects, and one from an Apache-2.0 project; see [CREDITS.md](CREDITS.md).
