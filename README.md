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

```mermaid
flowchart LR
  sources["Slack, email,<br/>meetings, pull requests"] -->|"what people said"| capture["Capture"]
  capture -->|"files and updates issues"| linear[("Linear")]
  rules[/"Rules"/] -->|"what a good issue is"| reconcile["Reconcile<br/>Report"]
  linear <-->|"fixes"| reconcile
  linear -->|"choices for a person"| ask["Remind<br/>Brief"]
  ask <-->|"questions and answers"| team["Your team"]
```

## One issue, start to finish

1. **Monday, in Slack.** Sam writes: "Can we have the Acme demo ready by 7 Jan?"
2. **Within the hour, Capture** files *Ship the Acme demo* in Triage, with a link to Sam's message.
3. **Tuesday morning, Reconcile** admits it, assigns Priya, sets the due date to 7 Jan and the
   priority to High, because a customer is waiting.
4. **Thursday, Priya's pull request merges.** Reconcile ticks the matching *Done when* box.
5. **8 Jan, Remind** posts in #engineering: "@Priya Ship the Acme demo: due 7 Jan. Done, or what
   is the new date?"
6. **Priya replies "14 Jan".** Remind saves the new date on the issue.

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
