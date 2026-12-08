# MindoMation OpenCode Kit

A project-local OpenCode starter for MindoMation: channel rules, specialist agents, reusable skills and slash commands.

## Included
- `opencode.jsonc` — project config selecting the custom `mindomation` primary agent.
- `AGENTS.md` — project-wide rules and production gates.
- `.opencode/agents/` — director, researcher, script editor, visual director and QA reviewer.
- `.opencode/skills/` — channel, competitor analysis, research, script, 2D, Remotion, local TTS, QA and SEO instructions.
- `.opencode/commands/` — `/new-short`, `/competitor`, `/research`, `/script`, `/storyboard`, `/produce`, `/qa`, `/seo`, `/channel-audit`.
- `docs/` — channel bible, competitor study template and pipeline contract.

## Install into an existing project (macOS)
Unzip this kit, then run:

```bash
cd /path/to/unzipped/mindomation-opencode-kit
chmod +x install.sh
./install.sh "/path/to/your/existing/mindomation-project"
```

The installer backs up colliding files into a timestamped `.mindomation-kit-backup-*` folder before copying. Review the backup and merged files before committing.

## Start OpenCode

```bash
cd "/path/to/your/existing/mindomation-project"
opencode
```

Try these commands in the OpenCode TUI:

```text
/channel-audit
/competitor https://www.youtube.com/@COMPETITOR/shorts
/new-short Why do some charging cables have a cylinder near the plug?
```

Type `/` to select project-local slash commands. They become available when OpenCode starts in this repository.

## First-run note
This kit does not assume your current Remotion app, package scripts, MCP servers, local TTS engine or image tools. The first audit/production run must inspect what exists and reuse the architecture. Do not overwrite the current project structure.

## Competitor input
A competitor channel URL was not included with the setup request. Supply it to `/competitor <URL>`. The workflow analyses publicly accessible examples and reports limitations instead of inventing view counts or scene details.

## SEO contract
`/seo <topic>` produces only `SEO Title` and `YouTube Tags`; tags must be under 500 characters including comma and space characters.
