<p align="center">
  <img src="docs/assets/banner.svg" alt="Canola: ESLint for your Linear workspace" width="100%">
</p>

<p align="center">
  <a href="https://github.com/zacchaeuschok/canola-linear/actions/workflows/ci.yml"><img src="https://github.com/zacchaeuschok/canola-linear/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/github/package-json/v/zacchaeuschok/canola-linear?label=version&color=0155BF" alt="Version">
  <img src="https://img.shields.io/badge/node-%E2%89%A522.18-0155BF" alt="Node 22.18 or later">
  <a href="llms.txt"><img src="https://img.shields.io/badge/docs_for_agents-llms.txt-0155BF" alt="Docs for agents: llms.txt"></a>
</p>

<p align="center">
  <a href="docs/01-getting-started.md">Getting started</a> |
  <a href="docs/02-core-concepts.md">Core concepts</a> |
  <a href="docs/03-configure.md">Configure</a> |
  <a href="docs/04-command-line-interface.md">Command line</a> |
  <a href="docs/05-rules.md">Rules</a> |
  <a href="docs/07-integrations.md">Integrations</a>
</p>

Canola is ESLint for a Linear workspace. It keeps your issues up to date with what your team says
and does.

- 📏 **Rules** say what a good issue looks like.
- 🔍 **`lint`** lists the issues that break them.
- 🔧 **Agent skills** fix what they can, and 💡 ask the one person who can fix the rest.

## One issue, start to finish

<img alt="One issue, start to finish. Monday: someone asks in Slack for the Acme demo by 7 Jan, and Capture files it in Triage. Tuesday: Reconcile admits it and assigns Priya, fixing the workstream and owner rules. Thursday: Priya's pull request merges and Reconcile ticks the Done when box. 8 Jan: Remind asks whether it is done or what the new date is, for the overdue rule. Priya replies 14 Jan and Remind saves the new due date." src="docs/assets/one-issue.svg">

Fixes are saved without asking anyone. Questions go to the one person who can answer them.

## Quick start

There are two ways to start. Neither changes Linear until you say so.

### 🧩 Install the plugin in your agent

The plugin adds the five skills and connects Linear's MCP server. It needs no API key.

```text
/plugin install canola --marketplace zacchaeuschok/canola-linear
```

Sign in to Linear when `/mcp` asks, then try one skill on one issue:

```text
Use canola:reconcile on ENG-1337
```

In Codex, add the marketplace with `codex plugin marketplace add zacchaeuschok/canola-linear`.

### ⌨️ Lint your workspace with the CLI

`init` checks your key, writes `canola.yaml` with every rule listed, and counts the problems:

```sh
export LINEAR_API_KEY=lin_api_…   # Linear: Settings → Security & access
npx github:zacchaeuschok/canola-linear init
```

```
✓ Signed in to Acme as Sam Lee
✓ Wrote canola.yaml, listing every rule and its options
✓ Wrote 5 skills to .claude/skills
✓ Found 23 problems in 84 open issues

Next:
  npx github:zacchaeuschok/canola-linear lint
  claude "Use the reconcile skill on ENG-1337"
```

🤖 **Or let your coding agent set it up.** Paste this into Claude Code, Codex or Cursor:

```text
Set up Canola for my Linear workspace. Read
https://raw.githubusercontent.com/zacchaeuschok/canola-linear/main/docs/01-getting-started.md
and follow "For coding agents" exactly. Stop and tell me when a step needs me.
```

[Getting started](docs/01-getting-started.md) also sets Canola up for a whole team.

## Configuration

`init` writes `canola.yaml` with every rule listed. Uncomment a line to change it:

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
```

`drift` and `work-in-progress` are names of [rules](docs/05-rules.md). The first value is the
severity:

- `"off"`: the skills and `lint` ignore the rule.
- `"warn"`: `lint` reports it and exits with 0.
- `"error"`: `lint` reports it and exits with 1.

The object after the severity sets the rule's options. The skills carry a copy of the rules, so run
`skills` or `apply` after a change. [Configure](docs/03-configure.md) covers every other setting.

## Status

- ✅ **Stable:** the rules, `init`, `lint`, Capture, Reconcile and Report.
- 🧪 **Beta:** Remind, Brief, and the plugin for Claude Code, Codex and Agent Plugins hosts.
- ⚠️ **Depends on Linear's betas:** Linear Agent, and Automations on Linear's Business and
  Enterprise plans.
