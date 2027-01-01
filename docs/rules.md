# Rules

Each rule says what a good issue or project looks like. `configs/recommended.yaml` turns every rule
on. Change a rule's severity or options in [`canola.yaml`](configure.md).

A rule is one of two kinds:

- **Fixed by Canola.** Reconcile or Report saves the fix, like `eslint --fix`. Recommended severity: `error`.
- **Asked of a person.** The fix needs someone's choice. Remind, Brief or a project update asks
  them, like an ESLint suggestion. Recommended severity: `warn`.

`lint` also runs the rules marked *checked by `lint`*. The skills check every rule.

## Fixed by Canola

- **[`title-verb`](../rules/title-verb.md)** An issue's title starts with a verb that says who
  closes the loop. Checked by `lint`.
  - `verbs`: each allowed verb and what it means. Default: Decide, Ship, Fix, Secure, Submit, Meet.
- **[`title-length`](../rules/title-length.md)** An issue's title is short, with no prefix and
  no full stop. Checked by `lint`.
  - `longest`: the most characters a title may have. Default: 60.
- **[`one-outcome`](../rules/one-outcome.md)** An issue serves exactly one outcome. Checked by `lint`.
- **[`workstream`](../rules/workstream.md)** An admitted issue has exactly one Workstream label.
  Checked by `lint`.
- **[`owner`](../rules/owner.md)** An admitted issue has an assignee. Checked by `lint`.
- **[`project-update`](../rules/project-update.md)** An open project has a current update.
  - `days`: how old the latest update may be. Default: 6.

## Asked of a person

- **[`overdue`](../rules/overdue.md)** An open issue is past its due date or due soon. Checked by `lint`.
  - `days`: how many days ahead counts as due soon. Default: 7.
- **[`stuck`](../rules/stuck.md)** An open issue has stopped moving.
  - `waiting`: working days in Waiting with no change. Default: 3.
  - `started`: working days started with no change. Default: 5.
  - `unanswered`: working days since someone outside the team asked. Default: 2.
- **[`work-in-progress`](../rules/work-in-progress.md)** A person has started more issues than
  they can finish. Checked by `lint`.
  - `max`: started issues per person. Default: 2.
  - `ignore`: statuses that do not count. Default: Waiting.
- **[`missed-target`](../rules/missed-target.md)** A project's target date has passed.
- **[`probe-deadline`](../rules/probe-deadline.md)** An exploratory project has reached the date
  to decide on it.
- **[`drift`](../rules/drift.md)** An open project has stopped moving.
  - `weeks`: weeks with no issue started or finished. Default: 2.
- **[`emerging-work`](../rules/emerging-work.md)** Work is becoming a commitment nobody named.
  - `issues`: issues in no project that share a party or a technology. Default: 3.
  - `weeks`: the span they were filed over. Default: 2.

## lint

```sh
npx github:zacchaeuschok/canola-linear lint
```

`lint` reads every open issue outside Triage and prints one line per problem: the issue or person,
the severity, the message and the rule. It changes nothing. It exits with 1 when any problem is an
error, so it can run in CI.
