# Configure

Canola has seven settings. Four live in files in your folder. Three live in Linear, because
Linear's API cannot write them.

1. [Rules](#rules)
2. [Workstream labels](#workstream-labels)
3. [House style](#house-style)
4. [Custom skills](#custom-skills)
5. [Skill teams](#skill-teams)
6. [Automations](#automations)
7. [Command-line settings](#command-line-settings)

## Rules

`canola.yaml` says which rules are on, at what severity, with which options. `init` writes one
that lists every rule as a commented line. Uncomment a line to change that rule.

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
  stuck: [warn, { waiting: 5 }]
```

- **`extends`:** starts from `recommended`, or from another `.yaml` file beside this one. This
  file's settings override it.
- **`rules`:** gives each rule a severity, or a severity and options.
- **Options:** replace the rule's defaults one at a time. Options you leave out keep their default.

The severity is one of three values:

- **`error`:** `lint` reports the rule and exits with 1.
- **`warn`:** `lint` reports the rule and exits with 0.
- **`off`:** the skills and `lint` ignore the rule.

The skills carry a copy of the rules. Run `canola apply` or `canola skills` after a change to
update them. [Rules](05-rules.md) lists every option.

## Workstream labels

Workstream labels say which work Canola admits from Triage. Each team has a label group called
Workstream. Reconcile admits an issue only when it fits one label's Track rule and no Not rule.

```yaml
kind: IssueLabel
name: workstream-bug
spec:
  team: ENG
  parent: workstream
  name: Bug
  description: "Something in the product does not work as it should. Track: anything a user or test can reproduce. Not: questions answered in chat."
```

A team with no Workstream labels gives Reconcile nothing to admit. Reconcile then declines every
issue in that team's Triage. `init` warns about each such team.

## House style

The house style says how your team writes and owns issues. It lives in Linear's workspace guidance,
under Settings → AI & agents → Linear Agent. Every skill reads it.

- **Writing:** how to write a title and a description.
- **Fields:** what each priority means and how to estimate.
- **Owners:** who owns each workstream. The `owner` rule assigns issues by it.

## Custom skills

A custom skill is one your team writes. Put it in `.agents/skills/<name>/SKILL.md`, in the
[Agent Skills](https://agentskills.io) format. Canola builds it with the rules and the protocol, as
it builds its own skills.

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

- **`name`:** matches the folder's name. It cannot be the name of one of Canola's skills.
- **`metadata.title`:** the name Linear shows. The default is `name`.
- **`metadata.team`:** the one team the skill is shared with. Without it, the skill belongs to the
  workspace.

## Skill teams

A team's Automations can use only the skills shared with that team. Share one of Canola's skills
with a manifest in `linear/skills.yaml`:

```yaml
kind: AgentSkill
name: reconcile
spec:
  team: ENG
```

## Automations

An Automation runs one skill on a schedule in Linear. Create one per skill in a team's settings →
Automations.

- **Trigger:** when it runs, such as every hour or weekdays at 09:00.
- **Connectors:** the sources it may read. Give each skill only the ones it needs.
- **Instructions:** the skill, picked by typing `/`, and its scope. Remind and Brief also name the
  one channel or person they post to.

[Integrations](07-integrations.md) gives the usual schedule.

## Command-line settings

- **`LINEAR_API_KEY`:** your Linear personal API key. Every command except `skills` and `plugin`
  needs it.
- **`--root <path>`:** the folder that holds `canola.yaml`, `linear/` and `.agents/skills/`. The
  default is the current folder.
