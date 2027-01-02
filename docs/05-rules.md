# Rules

Every rule is on in `recommended`. Change a rule's severity or options in
[`canola.yaml`](03-configure.md#rules-canolayaml).

- 🔧 **Canola fixes it.** Reconcile or Report saves the fix, like `eslint --fix`. Recommended:
  `error`.
- 💡 **Canola asks a person.** Remind, Brief or a project update asks the one person who can choose.
  Recommended: `warn`.
- 🔍 **`lint` checks it.** The rule has a check in code. The skills apply every rule.

## 🔧 Canola fixes it

- 🔍 **[`title-verb`](../rules/title-verb.md):** an issue's title starts with a verb that says who
  closes the loop.
  - `verbs`: each allowed verb and what it means. Default: Decide, Ship, Fix, Secure, Submit, Meet.
- 🔍 **[`title-length`](../rules/title-length.md):** an issue's title is short, with no prefix and
  no full stop.
  - `longest`: the most characters a title may have. Default: 60.
- 🔍 **[`one-outcome`](../rules/one-outcome.md):** an issue serves exactly one outcome.
- 🔍 **[`workstream`](../rules/workstream.md):** an admitted issue has exactly one Workstream label.
- 🔍 **[`owner`](../rules/owner.md):** an admitted issue has an assignee.
- **[`project-update`](../rules/project-update.md):** an open project has a current update.
  - `days`: how old the latest update may be. Default: 6.

## 💡 Canola asks a person

- 🔍 **[`overdue`](../rules/overdue.md):** an open issue is past its due date or due soon.
  - `days`: how many days ahead counts as due soon. Default: 7.
- **[`stuck`](../rules/stuck.md):** an open issue has stopped moving.
  - `waiting`: working days in Waiting with no change. Default: 3.
  - `started`: working days started with no change. Default: 5.
  - `unanswered`: working days since someone outside the team asked. Default: 2.
- 🔍 **[`work-in-progress`](../rules/work-in-progress.md):** a person has started more issues than
  they can finish.
  - `max`: started issues per person. Default: 2.
  - `ignore`: statuses that do not count. Default: Waiting.
- **[`missed-target`](../rules/missed-target.md):** a project's target date has passed.
- **[`probe-deadline`](../rules/probe-deadline.md):** an exploratory project has reached the date
  to decide on it.
- **[`drift`](../rules/drift.md):** an open project has stopped moving.
  - `weeks`: weeks with no issue started or finished. Default: 2.
- **[`emerging-work`](../rules/emerging-work.md):** work is becoming a commitment nobody named.
  - `issues`: issues in no project that share a party or a technology. Default: 3.
  - `weeks`: the span they were filed over. Default: 2.
