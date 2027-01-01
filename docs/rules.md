# Rules

Each rule is a file in `rules/<id>.md`, in the shape of an ESLint rule: a description, default
options, and text the agent reads, with `{{option}}` filled in. A rule is one of two kinds, as in
ESLint:

- **Fixable.** A skill fixes it by saving, the way `eslint --fix` applies fixes. Example:
  `title-verb`, `owner`, `workstream`, `project-update`.
- **Has suggestions.** The fix needs a person's choice, so a skill asks and never saves it. Example:
  `stuck`, `overdue`, `work-in-progress`, `missed-target`, `emerging-work`.

A team turns rules on in `canola.yaml`, the way `eslint.config.js` does. Without one,
`configs/recommended.yaml` applies. A config can extend Canola's `recommended` or a `.yaml` file
beside it, and later settings replace earlier ones:

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
  title-verb: [error, { verbs: { Ship: we deliver something new., Fix: we repair what broke. } }]
```

Severity means what it means in ESLint: `off` turns a rule off, and `error` makes `lint` exit with 1.
Skills follow every rule that is on.

`lint` checks the rules a program can check without judgement: titles, Workstream labels, owners,
due dates and work in progress. The skills check all of them.

## Every rule

- **`drift`** (suggest): An open project has stopped moving.
- **`emerging-work`** (suggest): Work is becoming a commitment nobody named.
- **`missed-target`** (suggest): A project's target date has passed.
- **`one-outcome`** (fix): An issue serves exactly one outcome.
- **`overdue`** (suggest): An open issue is past its due date or due soon.
- **`owner`** (fix): An admitted issue has an assignee.
- **`probe-deadline`** (suggest): An exploratory project has reached the date to decide on it.
- **`project-update`** (fix): An open project has a current update.
- **`stuck`** (suggest): An open issue has stopped moving.
- **`title-length`** (fix): An issue's title is short and plain.
- **`title-verb`** (fix): An issue's title starts with a verb that says who closes the loop.
- **`work-in-progress`** (suggest): A person has started more issues than they can finish.
- **`workstream`** (fix): An admitted issue has exactly one Workstream label.
