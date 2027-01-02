# Configure Canola

You configure Canola in two places:

1. **Files in your folder or configuration repo:** `canola.yaml`, `linear/*.yaml` and
   `.agents/skills/`. Canola reads them each time it runs.
2. **Linear's settings:** the workspace guidance and each Automation. Linear's API cannot write
   these, so you set them in Linear. A configuration repo can still keep a copy in git, and
   `canola plan` tells you when they differ.

These are all the settings:

- **Rules** in `canola.yaml`: which rules are on, at what severity, with which options.
- **Workstream labels** in Linear or `linear/labels.yaml`: which work Canola admits from Triage.
- **House style** in Linear's workspace guidance: how issues are written, and who owns each
  workstream.
- **Your own skills** in `.agents/skills/`: skills Canola stores beside its own.
- **Skill teams** in `linear/skills.yaml`: which team's Automations can use each skill.
- **Automations** in Linear: when each skill runs, what it reads and where it posts.
- **Linear's other settings** in `linear/*.yaml`, optionally: teams, statuses, templates and
  views. [Settings as code](settings.md) lists every kind.
- **The command line:** `LINEAR_API_KEY` and `--root`. [Command line](command-line-interface.md)
  describes them.

## Rules

`canola.yaml` sits in the folder you run `canola` from. Without one, every rule is on at its
recommended severity.

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
  stuck: [warn, { waiting: 5 }]
```

- `extends` starts from `recommended` or from another `.yaml` file beside this one, so several
  teams can share one set of rules. Settings in this file override the one it extends.
- `rules` sets each rule to a severity, or to a severity and options.

The severity is one of three values:

- `"off"` turns the rule off. The skills ignore it, and `lint` does not check it.
- `"warn"` turns the rule on. `lint` reports it but still exits with 0.
- `"error"` turns the rule on. `lint` exits with 1.

Options you give replace the rule's defaults one by one. Options you leave out keep their default.
[Rules](rules.md) lists every rule with its options and defaults.

The skills carry a copy of the rules. After a change, run `canola apply` to update them in Linear,
or `canola skills` to update them on your laptop.

## Workstream labels

Each team has a label group called Workstream. Each label's description says what it covers, what
to track and what not to. Reconcile admits an issue from Triage only when it fits one label's
Track rule and no Not rule, and declines the rest.

```yaml
kind: IssueLabel
name: workstream-bug
spec:
  team: ENG
  parent: workstream
  name: Bug
  description: "Something in the product does not work as it should. Track: anything a user or test can reproduce. Not: questions answered in chat."
```

## House style

Linear's workspace guidance, in Settings → AI & agents → Linear Agent, is read by every skill. Put
what your team decides there: how to write a description, what each priority means, how to
estimate, and who owns each workstream. The `owner` rule assigns issues by it.

## Your own skills

Put a skill in `.agents/skills/<name>/SKILL.md`, in the [Agent Skills](https://agentskills.io)
format. Canola stores it in Linear with its own skills, and ends it with the rules and the
protocol too.

```markdown
---
name: triage-support
description: File each support email as a Bug or a Question.
metadata:
  title: Triage support
  team: ENG
---
1. Read the support inbox ...
```

- `name` must match the folder's name, and cannot be the name of one of Canola's skills.
- `metadata.title` is the name Linear shows. Default: `name`.
- `metadata.team` shares the skill with one team. Without it, the skill belongs to the workspace.

## Skill teams

A team's Automations can use only the skills shared with that team. To share one of Canola's
skills, add a manifest with the skill's name and the team:

```yaml
kind: AgentSkill
name: reconcile
spec:
  team: ENG
```

## Automations

An Automation runs one skill on a schedule. Create one per skill in a team's settings →
Automations, and set three things:

- **Trigger:** when it runs, such as every hour or weekdays at 09:00.
- **Connectors:** the sources it may read. Give each skill only the ones it needs.
- **Instructions:** the skill, picked by typing `/`, and its scope. Remind and Brief also need the
  one channel or person they post to.

[Integrations](integrations.md#linear-automations) gives the usual schedule and the steps. On a
plan without Automations, run the skills with Claude Code instead.
