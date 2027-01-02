<p align="center">
  <img src="docs/assets/banner.svg" alt="Canola: ESLint for your Linear workspace" width="100%">
</p>

<p align="center">
  <a href="https://github.com/zacchaeuschok/canola-linear/actions/workflows/ci.yml"><img src="https://github.com/zacchaeuschok/canola-linear/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/github/package-json/v/zacchaeuschok/canola-linear?label=version&color=0155BF" alt="Version">
</p>

<p align="center">
  <a href="docs/01-getting-started.md">Getting started</a> |
  <a href="docs/02-core-concepts.md">Core concepts</a> |
  <a href="docs/03-configure.md">Configure</a> |
  <a href="docs/04-command-line-interface.md">Command line</a> |
  <a href="docs/05-rules.md">Rules</a> |
  <a href="docs/07-integrations.md">Integrations</a>
</p>

Canola is ESLint for a Linear workspace. Its rules say what a good issue looks like. Agent skills
fix the issues that break them, or ask the one person who can.

- **Rules:** say what a good issue or project looks like.
- **`lint`:** lists the open issues that break the rules.
- **Skills:** save each fix, or ask a person when the fix needs their choice.

## One issue, start to finish

<img alt="One issue, start to finish. Monday: someone asks in Slack for the Acme demo by 7 Jan, and Capture files it in Triage. Tuesday: Reconcile admits it and assigns Priya, fixing the workstream and owner rules. Thursday: Priya's pull request merges and Reconcile ticks the Done when box. 8 Jan: Remind asks whether it is done or what the new date is, for the overdue rule. Priya replies 14 Jan and Remind saves the new due date." src="docs/assets/one-issue.svg">

Canola saves fixes without asking anyone. It sends each question to the one person who can answer.

## Installation

Canola installs two ways. Neither changes Linear until you ask it to.

### Plugin

The plugin adds the five skills to Claude Code and connects Linear's MCP server. It needs no API
key.

```text
/plugin install canola --marketplace zacchaeuschok/canola-linear
```

Sign in to Linear when `/mcp` asks. Then run one skill on one issue:

```text
Use canola:reconcile on ENG-1337
```

In Codex, add the marketplace with `codex plugin marketplace add zacchaeuschok/canola-linear`.

### Command line

`init` checks your Linear API key, writes `canola.yaml` and counts the problems in your issues.

```sh
export LINEAR_API_KEY=lin_api_…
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

Create the key in Linear under Settings → Security & access.

### Agent setup

A coding agent can run the setup for you. Paste this into Claude Code, Codex or Cursor:

```text
Set up Canola for my Linear workspace. Read
https://raw.githubusercontent.com/zacchaeuschok/canola-linear/main/docs/01-getting-started.md
and follow "Agent instructions" exactly. Stop and tell me when a step needs me.
```

[Getting started](docs/01-getting-started.md) covers team setup too.

## Configuration

`canola.yaml` turns rules on and sets their options. `init` writes one that lists every rule as a
commented line. Uncomment a line to change that rule:

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
```

`drift` and `work-in-progress` are names of [rules](docs/05-rules.md). The first value is the
severity:

- **`off`:** the skills and `lint` ignore the rule.
- **`warn`:** `lint` reports the rule and exits with 0.
- **`error`:** `lint` reports the rule and exits with 1.

The object after the severity sets the rule's options. The skills carry a copy of the rules.
Run `skills` or `apply` after a change to update them. [Configure](docs/03-configure.md) covers every other
setting.

## Status

- **Stable:** the rules, `init`, `lint`, Capture, Reconcile and Report.
- **Beta:** Remind, Brief and the plugin.
- **Dependencies:** Linear Agent and Linear Automations. Linear Agent is in beta. Automations need
  Linear's Business or Enterprise plan.
