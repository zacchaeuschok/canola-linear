# Rules

`recommended` turns every rule on. Change a rule's severity or options in
[`canola.yaml`](03-configure.md#rules).

- **Fix:** Reconcile or Report saves the fix, as `eslint --fix` does. The recommended severity
  is `error`.
- **Suggestion:** Remind, Brief or a project update asks one person to choose. The recommended
  severity is `warn`.
- **`lint`:** checks the rules marked "checked by `lint`". The skills apply every rule.

## Fixes

- **[`title-verb`](../rules/title-verb.md):** an issue's title starts with a verb that says who
  closes the loop. Checked by `lint`.
  - `verbs`: each allowed verb and its meaning. Default: Decide, Ship, Fix, Secure, Submit, Meet.
- **[`title-length`](../rules/title-length.md):** an issue's title is short, with no prefix and
  no full stop. Checked by `lint`.
  - `longest`: the most characters a title may have. Default: 60.
- **[`one-outcome`](../rules/one-outcome.md):** an issue serves exactly one outcome. Checked by
  `lint`.
- **[`workstream`](../rules/workstream.md):** an admitted issue has exactly one Workstream label.
  Checked by `lint`.
- **[`owner`](../rules/owner.md):** an admitted issue has an assignee. Checked by `lint`.
- **[`project-update`](../rules/project-update.md):** an open project has a current update.
  - `days`: the most days since the latest update. Default: 6.

## Suggestions

- **[`overdue`](../rules/overdue.md):** an open issue is past its due date or due soon. Checked
  by `lint`.
  - `days`: how many days ahead counts as due soon. Default: 7.
- **[`stuck`](../rules/stuck.md):** an open issue has stopped moving.
  - `waiting`: working days in Waiting with no change. Default: 3.
  - `started`: working days started with no change. Default: 5.
  - `unanswered`: working days since someone outside the team asked. Default: 2.
- **[`work-in-progress`](../rules/work-in-progress.md):** a person has started more issues than
  they can finish. Checked by `lint`.
  - `max`: started issues per person. Default: 2.
  - `ignore`: statuses that do not count. Default: Waiting.
- **[`missed-target`](../rules/missed-target.md):** a project's target date has passed.
- **[`probe-deadline`](../rules/probe-deadline.md):** an exploratory project has reached its
  decision date.
- **[`drift`](../rules/drift.md):** an open project has stopped moving.
  - `weeks`: weeks with no issue started or finished. Default: 2.
- **[`emerging-work`](../rules/emerging-work.md):** work is becoming a commitment nobody named.
  - `issues`: issues in no project that share a party or a technology. Default: 3.
  - `weeks`: the span they were filed over. Default: 2.
