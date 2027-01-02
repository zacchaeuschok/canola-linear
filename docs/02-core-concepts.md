# Core concepts

Rules say what a good issue looks like. Skills apply the rules inside an agent. The `canola`
command builds the skills and lints your issues.

1. [Rules](#rules)
2. [Configuration file](#configuration-file)
3. [Skills](#skills)
4. [Protocol](#protocol)
5. [Tracker file](#tracker-file)
6. [Command line](#command-line)
7. [Settings as code](#settings-as-code)

## Rules

A rule says what a good issue or project looks like. Each rule is one Markdown file in `rules/`,
with settings at the top and plain English below. Here is `rules/stuck.md`, shortened:

```markdown
---
description: An open issue has stopped moving.
hasSuggestions: true
defaultOptions:
  waiting: 3
---
An open issue is stuck when it is Waiting with no change for {{waiting}} working days.
Suggest to the assignee one question with clear choices.
```

The agent reads the English. `{{waiting}}` becomes the option's value. Every rule has one of two
kinds of fix:

- **Fix:** a skill saves the change without asking anyone. For `owner`, Reconcile assigns the
  owner your house style names for the issue's workstream.
- **Suggestion:** a skill asks one person to choose. For `overdue`, Remind asks in Slack: "Ship
  the Acme demo: due 7 Jan. Done, or what is the new date?"

Seven rules also have a check in code. `lint` runs those seven. The other six need an agent's
judgement. [Rules](05-rules.md) marks each one.

## Configuration file

`canola.yaml` turns rules on and sets their options, as `eslint.config.js` does for ESLint. `init`
writes one that lists every rule as a commented line:

```yaml
extends: recommended
rules:
  # An open issue has stopped moving.
  # stuck: [ warn, { waiting: 3, started: 5, unanswered: 2 } ]
```

- **Rule line:** uncomment it to change that rule's severity or options.
- **`extends`:** starts from `recommended`, or from another `.yaml` file beside this one. Several
  teams can share one set of rules this way.

## Skills

A skill is a set of steps an agent follows, in a `SKILL.md` file in the
[Agent Skills](https://agentskills.io) format. Linear's agent, Claude Code and Codex all read this
format. Canola has five skills:

- **Capture:** files new work in Triage from Slack, email, meetings and pull requests.
- **Reconcile:** admits issues from Triage and saves the fixes for issues.
- **Report:** saves the fixes for projects and posts each project's update.
- **Remind:** asks people in one Slack thread about suggestions on their issues.
- **Brief:** sends one person a morning message about what needs them today.

ESLint reads its configuration file every time it runs. An agent in Linear cannot read your
repository. Canola therefore writes the rules into each skill when it builds the skills. Each built
skill has four parts:

1. The skill's steps, from `skills/<name>/SKILL.md`.
2. A Rules section, with every enabled rule and its options filled in.
3. The protocol, from `skills/protocol.md`.
4. The tracker file, from `trackers/linear.md`.

The skills keep the old rules until you build them again. Run `canola apply` to update the skills
in Linear, or `canola skills` to update them on your laptop.

## Protocol

The protocol says how a skill saves to a workspace that people and other tools change too.

- **Ownership:** each skill records the values it saved in a `Canola saved` line on the issue. It
  changes a field only while the field still holds that value. A person's edit always wins.
- **Admission:** new work enters through Triage. Only Reconcile admits it.
- **Repeat runs:** a skill saves only what differs. A second run over the same issues saves
  nothing.

Kubernetes tracks field ownership the same way, with server-side apply.

## Tracker file

The tracker file says what the skills' words mean in one tracker. The steps, rules and protocol
use general words such as Triage, Waiting and Agent notes. `trackers/linear.md` says what each word
means in Linear. It also names Linear's MCP server.

- **Skills:** another tracker needs one more file, such as `trackers/github.md`.
- **Command line:** another tracker also needs code. `lint` reads issues through Linear's API, and
  settings as code works only with Linear.

## Command line

The `canola` command runs on your laptop or in CI. It has eight commands:

- **`init`:** sets Canola up in a folder.
- **`lint`:** lists the problems in your open issues.
- **`skills`:** writes the built skills for Claude Code.
- **`plugin`:** writes the built skills as a plugin.
- **`import`, `plan` and `apply`:** keep Linear's settings in git.
- **`complete`:** records a manual step as done.

[Command line](04-command-line-interface.md) describes each one.

## Settings as code

A configuration repo can keep Linear's settings in git. It declares teams, labels, statuses,
templates, views and skills in `linear/*.yaml`. `canola plan` shows what would change.
`canola apply` changes Linear to match. [Settings as code](08-settings.md) lists every kind of
setting.
