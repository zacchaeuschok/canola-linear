# Canola

[Getting started](docs/getting-started.md) |
[Core concepts](docs/core-concepts.md) |
[Configure](docs/configure.md) |
[Rules](docs/rules.md) |
[Command line](docs/command-line-interface.md) |
[Integrations](docs/integrations.md)

Canola keeps your Linear issues up to date with what your team says and does. It works like ESLint
for a Linear workspace: rules say what a good issue looks like, `lint` finds the issues that break
them, and agent skills fix them or ask the right person.

## One issue, start to finish

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/one-issue-dark.svg">
  <img alt="One issue, start to finish. Monday: someone asks in Slack for the Acme demo by 7 Jan, and Capture files it in Triage. Tuesday: Reconcile admits it and assigns Priya, fixing the workstream and owner rules. Thursday: Priya's pull request merges and Reconcile ticks the Done when box. 8 Jan: Remind asks whether it is done or what the new date is, for the overdue rule. Priya replies 14 Jan and Remind saves the new due date." src="docs/assets/one-issue-light.svg">
</picture>

Fixes are saved without asking anyone. Questions go to the one person who can answer them.

## Installation and usage

Canola needs Node.js 22.18 or later and a Linear personal API key, from Settings → Security & access.

See which issues break the rules today. This reads Linear and changes nothing:

```sh
export LINEAR_API_KEY=lin_api_…
npx github:zacchaeuschok/canola-linear lint
```

```
ENG-1337   error  starts with "Rotate", not one of Decide, Ship, Fix, Secure, Submit, Meet  title-verb
Sam Lee    warn   has 6 issues started, over 2: ENG-1330, ENG-1329, …                        work-in-progress

23 problems (15 errors, 8 warnings) in 84 open issues
```

Then let an agent fix them. This writes the skills to `.claude/skills`:

```sh
npx github:zacchaeuschok/canola-linear skills
claude "Use the reconcile skill on ENG-1337"
```

To keep the workspace right every day, run each skill on a schedule with a Linear Automation or
cron. [Integrations](docs/integrations.md) shows the usual schedule, and
[Getting started](docs/getting-started.md#set-up-a-configuration-repo) sets up a team's
configuration repo.

## Configuration

Configure rules in `canola.yaml`, as in this example:

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
```

`drift` and `work-in-progress` are names of [rules](docs/rules.md). The first value is the
severity:

- `"off"`: turn the rule off.
- `"warn"`: turn the rule on. `lint` still exits with 0.
- `"error"`: turn the rule on. `lint` exits with 1.

The object after the severity sets the rule's options, such as `max`. Without a `canola.yaml`, every
rule is on with its default options. The skills carry a copy of the rules, so run `skills` or
`apply` again after a change. [Configure](docs/configure.md) covers the other settings: which work
Canola admits, your house style, and when each skill runs.

## Status

- **Stable:** the rules, `lint`, Capture, Reconcile and Report.
- **Beta:** Remind and Brief.
- **Depends on Linear's betas:** Linear Agent and Automations, which Linear lists for Business and
  Enterprise plans.
