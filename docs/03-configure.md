# Configure Canola

Every setting lives in one of two places:

- 📄 **Files in your folder.** Canola reads them each time it runs.
  - `canola.yaml`: which rules are on, at what severity, with which options.
  - `linear/*.yaml`: Workstream labels, which team can use each skill, and optionally Linear's
    other settings.
  - `.agents/skills/`: skills of your own.
- ⚙️ **Settings in Linear.** Linear's API cannot write these, so you set them in Linear.
  - Workspace guidance: your house style, and who owns each workstream.
  - Automations: when each skill runs, what it reads and where it posts.

The command line takes two more: `LINEAR_API_KEY` and `--root`.
[Command line](04-command-line-interface.md) describes them.

## Rules: `canola.yaml`

`init` writes this file with every rule listed at its recommended severity. Uncomment a line to
change it.

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
  stuck: [warn, { waiting: 5 }]
```

- **`extends`** starts from `recommended` or from another `.yaml` file beside this one. This file's
  settings override it.
- **`rules`** gives each rule a severity, or a severity and options.
  - `error`: `lint` reports it and exits with 1.
  - `warn`: `lint` reports it and exits with 0.
  - `off`: the skills and `lint` ignore it.
- **Options** replace the rule's defaults one at a time. Options you leave out keep their default.
  [Rules](05-rules.md) lists every option.

Run `canola apply` or `canola skills` after a change. The skills carry a copy of the rules.

## Admission: Workstream labels

Each team has a label group called Workstream. Reconcile admits an issue from Triage only when it
fits one label's Track rule and no Not rule.

```yaml
kind: IssueLabel
name: workstream-bug
spec:
  team: ENG
  parent: workstream
  name: Bug
  description: "Something in the product does not work as it should. Track: anything a user or test can reproduce. Not: questions answered in chat."
```

⚠️ A team with no Workstream labels has nothing Reconcile can admit. Reconcile declines every issue
in its Triage. `init` warns you about each such team.

## House style: workspace guidance

Linear's workspace guidance is in Settings → AI & agents → Linear Agent. Every skill reads it.

- **Writing:** how to write a title and a description.
- **Fields:** what each priority means, and how to estimate.
- **Owners:** who owns each workstream. The 🔧 `owner` rule assigns issues by it.

## Your own skills: `.agents/skills/`

Put a skill in `.agents/skills/<name>/SKILL.md`, in the [Agent Skills](https://agentskills.io)
format. Canola stores it in Linear beside its own skills, with the rules and the protocol added.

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

- **`name`** matches the folder's name. It cannot be the name of one of Canola's skills.
- **`metadata.title`** is the name Linear shows. Default: `name`.
- **`metadata.team`** shares the skill with one team. Without it, the skill belongs to the
  workspace.

## Skill teams: `linear/skills.yaml`

A team's Automations can use only the skills shared with that team. Share one of Canola's skills
with a manifest:

```yaml
kind: AgentSkill
name: reconcile
spec:
  team: ENG
```

## Schedule: Automations

An Automation runs one skill on a schedule. Create one per skill in a team's settings →
Automations.

- **Trigger:** when it runs, such as every hour or weekdays at 09:00.
- **Connectors:** the sources it may read. Give each skill only the ones it needs.
- **Instructions:** type `/` to pick the skill, then name its scope. Remind and Brief also name the
  one channel or person they post to.

[Integrations](07-integrations.md) gives the usual schedule.
