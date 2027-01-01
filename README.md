# Canola

Canola is ESLint for a Linear workspace. Rules say what a well-kept issue or project looks like.
Agent skills read what your team says in chat, meetings, email and pull requests, fix what the rules
let them fix, and ask a person about the rest.

## Try it

```sh
export LINEAR_API_KEY=lin_api_…                  # Linear → Settings → Security & access
npx github:zacchaeuschok/canola-linear lint      # reads Linear, changes nothing
```

```
ENG-1337   error  starts with "Rotate", not one of Decide, Ship, Fix, Secure, Submit, Meet  title-verb
Sam Lee    warn   has 6 issues started, over 2: ENG-1330, ENG-1329, …                        work-in-progress

23 problems (15 errors, 8 warnings) in 84 open issues
```

Then let an agent fix them:

```sh
npx github:zacchaeuschok/canola-linear skills    # writes the skills to .claude/skills
claude "Use the reconcile skill on ENG-1337"
```

## How it works

- **Rules** say what good looks like, one file each in `rules/`.
  - A fixable rule is fixed by a skill saving the change, like `eslint --fix`.
  - A rule with suggestions needs a person's choice, so a skill asks instead.
- **Skills** do the work, run by Linear's agent or by Claude Code or Codex on a schedule.
  - Capture turns messages, meetings and pull requests into issues.
  - Reconcile fixes issues. Report fixes projects and posts their updates.
  - Remind and Brief ask people about what the rules report.
- **The protocol** lets Canola, people and integrations write to one workspace without undoing
  each other, the way Kubernetes controllers share a cluster.

## Configure

A team turns rules on in `canola.yaml`. Without one, `configs/recommended.yaml` applies.

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
```

## Status

- **Stable:** the rules, the protocol, `lint`, Capture, Reconcile, Report, and settings as code
  for what Linear's API can write.
- **Beta:** Remind, Brief, and the steps `plan` lists for you to take by hand.
- **Depends on Linear's betas:** Linear Agent and Automations, which Linear lists for Business and
  Enterprise plans. On other plans, run the skills on a schedule outside Linear.

## Documentation

- [Rules](docs/rules.md): every rule, severities, options and `lint`.
- [Skills](docs/skills.md): each skill, the protocol, and where the skills run.
- [Settings as code](docs/settings.md): keep a team's labels, views and templates in git with
  `plan` and `apply`.
