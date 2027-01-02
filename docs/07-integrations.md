# Integrations

Canola runs in two loops, as ESLint runs in an editor and in CI. Both loops run the same skills
with the same rules.

- **Editor loop:** you run one skill on one issue in your agent and watch it. Use it to try Canola,
  change a rule or test a skill.
- **Scheduled loop:** a runtime runs each skill every day for the whole team. Linear Automations,
  Claude Managed Agents, Codex cloud and GitHub Actions can all run it.

The protocol lets both loops save to one workspace at the same time.

1. [Daily schedule](#daily-schedule)
2. [Linear Automations](#linear-automations)
3. [Claude Code and Codex](#claude-code-and-codex)
4. [CI](#ci)

## Daily schedule

With the usual schedule, a team's day runs like this:

- **Every hour:** Capture files new work in Triage.
- **08:00:** Reconcile admits what is in Triage and saves the fixes.
- **09:00:** Remind asks people in Slack about late and stuck issues. Brief sends one person their
  morning message.
- **During the day:** people reply in the Remind thread. Remind saves the answers.
- **Friday 17:00:** Report updates projects and posts each project's update.
- **Each pull request:** CI runs `canola plan` on the configuration repo.

## Linear Automations

A Linear Automation runs Linear's agent with one skill on a schedule. Linear offers Automations on
its Business and Enterprise plans.

1. **Skill teams:** share each skill with the team that will run it, in `linear/skills.yaml`.

   ```yaml
   kind: AgentSkill
   name: reconcile
   spec:
     team: ENG
   ```

2. **Apply:** run `canola apply` to store the skills in Linear.
3. **Automations:** create one per skill in the team's settings → Automations.
   - **Trigger:** the schedule above.
   - **Connectors:** only the sources the skill reads. Capture needs Slack, email and meeting
     notes. Remind needs only Slack. Report needs none.
   - **Instructions:** type `/`, pick the skill, then name the scope. An example is
     `/Remind on every team's open issues, posting in #engineering.`
4. **Record:** run `canola complete Automation/remind`, if you keep settings as code.

## Claude Code and Codex

Any agent that reads Agent Skills runs the same skills on a laptop or a server. Use it for the
editor loop. It can also run the scheduled loop when your Linear plan has no Automations.

1. **Skills:** install them one of two ways.
   - **Plugin:** `/plugin install canola --marketplace zacchaeuschok/canola-linear` also connects
     Linear's MCP server.
   - **Team rules:** `canola skills` writes skills built with your `canola.yaml` to
     `.claude/skills`.
2. **MCP servers:** connect one for every other source the skill reads, such as Slack and Gmail.
3. **Run:** run a skill once, or on a schedule with cron.

   ```sh
   claude -p "Use the reconcile skill"
   ```

## CI

`lint` exits with 1 on an error. A CI job can fail on it. A configuration repo also runs `plan`
on pull requests and `apply` on `main`:

```yaml
on:
  pull_request:
  push:
    branches: [main]
jobs:
  canola:
    runs-on: ubuntu-latest
    env:
      LINEAR_API_KEY: ${{ secrets.LINEAR_API_KEY }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npx canola plan
      - if: github.ref == 'refs/heads/main'
        run: npx canola apply
```

`apply` writes `canola.state.json`. Commit it after each `apply`. The next `plan` reads it to know
what Canola last saved.
