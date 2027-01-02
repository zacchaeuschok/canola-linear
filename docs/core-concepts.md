# Core concepts

This page describes each part of Canola, what it is made of and where it runs.

## What is Canola?

Canola is a configurable linter for a Linear workspace. It finds and fixes problems in your issues
and projects. A problem can be an issue with no owner, a title that says nothing, work that has not
moved for a week, or a project nobody has updated.

ESLint reads code and runs rules written in JavaScript. Canola's rules are about work, and most of
them need judgement, so an agent applies them. Canola has two runtimes:

- **The `canola` command** runs on your laptop or in CI. It checks the rules that code can check,
  and it writes the skills.
- **Agent skills** run in Linear's agent or in Claude Code. They apply every rule: they fix what
  they can and ask a person about the rest.

## Rules

A rule says what a good issue or project looks like. Each rule is one Markdown file in `rules/`.
Here is `rules/stuck.md`, shortened:

```markdown
---
description: An open issue has stopped moving.
hasSuggestions: true
defaultOptions:
  waiting: 3
  started: 5
---
An open issue is stuck when it is Waiting with no change for {{waiting}} working days, or started
with no change for {{started}} working days.
Suggest to the assignee one question with clear choices.
```

The frontmatter follows ESLint's rule `meta`. The body is the rule in plain English, for an agent
to read. `{{waiting}}` is replaced by the option's value.

Seven rules also have a check written in code, in `src/rules.ts`. `canola lint` runs those seven.
[Rules](rules.md) lists every rule and marks the seven.

### Rule fixes

A rule marked `fixable: true` has a fix that a skill saves without asking anyone. When an issue has
no assignee, Reconcile assigns the owner your house style names for its workstream. When a project's
latest update is more than six days old, Report posts a new one.

### Rule suggestions

A rule marked `hasSuggestions: true` needs a person's choice. A skill asks that person one
question. Remind asks in Slack: "Ship the Acme demo: due 7 Jan. Done, or what is the new date?"
The person's reply is saved on the issue.

## Configuration file

`canola.yaml` says which rules are on, at what severity, and with which options. It plays the part
of `eslint.config.js`:

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
```

Without a `canola.yaml`, Canola uses `recommended`. [Configure](configure.md) covers every setting.

## Shareable configurations

`extends` starts from another configuration. `recommended` is in `configs/recommended.yaml`, and
it turns every rule on. `extends: shared.yaml` starts from a file beside this one, so several teams
can share one set of rules.

## Skills

A skill is a set of instructions that an agent follows, in a `SKILL.md` file in the
[Agent Skills](https://agentskills.io) format. Linear's agent and Claude Code both read this format.
Canola ships five skills:

- **Capture** files new work in Triage from Slack, email, meetings and pull requests.
- **Reconcile** admits issues from Triage and saves the fixes for issue rules.
- **Report** saves the fixes for project rules and posts each project's update.
- **Remind** asks people in one Slack thread about the issues that need their answer.
- **Brief** sends one person a morning message about what needs them today.

[Skills](skills.md) describes each one.

### How rules reach a skill

ESLint reads its configuration file every time it runs. An agent in Linear cannot read your
repository, so Canola writes the configuration into the skill itself.

`canola skills` and `canola apply` build each skill from three parts:

1. The skill's own steps, from `skills/<name>/SKILL.md`.
2. A Rules section with each enabled rule and its options filled in, from `canola.yaml`.
3. The protocol, from `skills/protocol.md`.

For example, with `stuck: [warn, { waiting: 5 }]` in `canola.yaml`, every skill ends with this
text:

```markdown
## Rules

### stuck (suggest)

An open issue is stuck when it is Waiting with no change for 5 working days, ...

## Protocol
...
```

`canola skills` also adds your workspace guidance at the end, because Linear gives its own agent
that text and Claude Code has no other way to read it.

After you change `canola.yaml`, run `canola apply` again to update the skills in Linear, or
`canola skills` to update the copies on your laptop. Until then, the skills keep the old rules.

## Protocol

Many writers save to one Linear workspace at the same time: people, Git automations, integrations
and Canola's skills. The protocol says how a skill saves without undoing anyone else's work. Each
skill records the values it saved in a `Canola saved` line on the issue. It changes a field only
while the field still holds that value, so an edit by a person always wins. Kubernetes tracks
field owners the same way, with server-side apply.

## Settings as code

Canola can also keep Linear's own settings in git: teams, labels, statuses, templates, views and
the skills themselves. `canola plan` shows what would change, and `canola apply` changes it. This
is optional. [Settings as code](settings.md) lists every kind of setting it manages.

## Integrations

ESLint runs in editors, Git hooks and CI. Canola runs in these places:

- **Linear Automations** run each skill on a schedule.
- **Claude Code**, or any agent that reads Agent Skills, runs a skill on your laptop or a server.
- **CI** runs `canola lint`, and `canola plan` and `canola apply` for settings as code.

[Integrations](integrations.md) shows how to set up each one, and what runs at each time of day.

## Command line

The `canola` command has six commands: `lint`, `skills`, `import`, `plan`, `apply` and `complete`.
[Command line](command-line-interface.md) describes each one.
