# Core concepts

Canola is ESLint for a Linear workspace. Rules say what a good issue looks like. Agent skills fix
the issues that break them, or ask the one person who can.

## Canola runs in two places

- **The `canola` command** runs on your laptop or in CI.
  - `init` sets Canola up and `lint` lists problems. Neither changes Linear.
  - `skills` and `apply` build the skills, and `apply` stores them in Linear.
- **The skills** run inside an agent: Linear's own agent, or Claude Code.
  - They read your issues, Slack, email and meeting notes.
  - They save fixes to Linear and ask people questions in Slack.

## A rule is one Markdown file

Each rule in `rules/` has settings at the top and plain English below. The agent reads the English.
`{{waiting}}` becomes the option's value.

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

Every rule is one of two kinds:

- 🔧 **Canola fixes it.** A skill saves the fix without asking anyone.
  - `owner`: Reconcile assigns the owner your house style names for the issue's workstream.
  - `project-update`: Report posts an update when the last one is more than six days old.
- 💡 **Canola asks a person.** The fix needs someone's choice, so a skill asks them one question.
  - `overdue`: Remind asks in Slack, "Ship the Acme demo: due 7 Jan. Done, or what is the new
    date?"
  - Their reply is saved on the issue.

🔍 Seven rules also have a check in code, which `lint` runs. The other six need an agent's
judgement. [Rules](05-rules.md) marks each one.

## `canola.yaml` turns rules on

`canola.yaml` plays the part of `eslint.config.js`. `init` writes one that lists every rule at its
recommended severity:

```yaml
extends: recommended
rules:
  # 💡 An open issue has stopped moving.
  # stuck: [ warn, { waiting: 3, started: 5, unanswered: 2 } ]
```

- **Uncomment a line** to change that rule.
- **`extends`** starts from `recommended`, or from another `.yaml` file beside this one. Several
  teams can share one set of rules that way.

## Skills carry a copy of the rules

ESLint reads its config file every time it runs. Linear's agent cannot read your repository, so
Canola writes the rules into each skill.

- **`canola skills` and `canola apply`** build each skill from four parts:
  1. the skill's own steps, from `skills/<name>/SKILL.md`;
  2. a Rules section, with every enabled rule and its options filled in;
  3. the protocol, from `skills/protocol.md`;
  4. the tracker file, from `trackers/linear.md`.
- **After you change `canola.yaml`,** run `apply` to update the skills in Linear, or `skills` to
  update them on your laptop. Until then, the skills follow the old rules.
- **On a laptop,** `canola skills` also adds your workspace guidance. Linear gives its own agent
  that text directly.

## Five skills do the work

- **Capture** files new work in Triage from Slack, email, meetings and pull requests.
- **Reconcile** admits issues from Triage and saves the 🔧 fixes for issues.
- **Report** saves the 🔧 fixes for projects and posts each project's update.
- **Remind** 🧪 asks people in one Slack thread about the 💡 issues that need their answer.
- **Brief** 🧪 sends one person a morning message about what needs them today.

[Skills](06-skills.md) describes each one. 🧪 marks a beta.

## The protocol stops writers undoing each other

People, Git automations, integrations and Canola all save to one workspace.

- **Each skill records what it saved** in a `Canola saved` line on the issue.
- **It changes a field only while the field still holds that value.** A person's edit always wins.
- **Kubernetes does the same** with server-side apply, which records who owns each field.

## One file holds everything about Linear

The steps, rules and protocol name the tracker's features in general words: Triage, Waiting, Agent
notes, attaching a source. `trackers/linear.md` says what each word means in Linear.

- **For the skills,** another tracker needs one more file, such as `trackers/github.md`. The steps,
  rules and protocol stay the same.
- **For the `canola` command,** another tracker also needs code: `lint` reads issues through
  Linear's API, and settings as code is Linear only.

## Linear's settings can live in git

This part is optional. A configuration repo can declare teams, labels, statuses, templates, views
and skills in `linear/*.yaml`.

- `canola plan` shows what would change.
- `canola apply` changes Linear to match.

[Settings as code](08-settings.md) lists every kind of setting.
