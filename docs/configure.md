# Configure Canola

Canola has four settings. Rules live in `canola.yaml`. The other three live in Linear, or in
[settings as code](settings.md) if you keep Linear's settings in git.

- **Rules:** what a good issue looks like, in `canola.yaml`.
- **Workstream labels:** which work Canola admits.
- **House style:** how issues are written, and who owns which work.
- **Automations:** when each skill runs, and what it reads.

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

Each rule's setting is a severity, or a severity and options:

- `"off"` turns the rule off. The skills ignore it, and `lint` does not check it.
- `"warn"` turns the rule on. `lint` reports it but still exits with 0.
- `"error"` turns the rule on. `lint` exits with 1.

Options you give replace the rule's defaults one by one. Options you leave out keep their default.
[Rules](rules.md) lists every rule with its options and defaults.

`extends` starts from `recommended` or from another `.yaml` file beside this one, so several
teams can share one config. Settings in this file override the one it extends.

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

## Automations

An Automation runs one skill on a schedule, with the connectors it may read. Create one per skill in
a team's settings → Automations. The usual schedule:

- **Capture:** every hour, reading chat, email, meeting notes and pull requests.
- **Reconcile:** every morning.
- **Remind:** every working morning, posting in the one channel its instructions name.
- **Brief:** every working morning, posting to the one person its instructions name.
- **Report:** every Friday.

On a plan without Automations, run the same skills on a schedule with
`claude -p "Use the reconcile skill"`.
