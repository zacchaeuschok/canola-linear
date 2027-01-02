# Integrations

Canola runs in three places. The skills run in Linear or in Claude Code. The `canola` command runs
in CI.

## A working day

With the usual schedule, a team's day runs like this:

- **Every hour:** Capture reads new Slack messages, email, meeting notes and pull requests, and
  files new work in Triage.
- **08:00:** Reconcile admits or declines what is in Triage and saves the fix rules' fixes.
- **09:00:** Remind asks people in #engineering about late and stuck issues. Brief sends one
  person their morning message.
- **During the day:** people reply in the Remind thread. The next run saves their answers.
- **Friday 17:00:** Report updates projects and posts each project's update.
- **On every pull request to the configuration repo:** CI runs `canola plan`.

## Linear Automations

An Automation runs Linear's agent on a schedule with one skill. Linear offers Automations on its
Business and Enterprise plans.

1. Run `canola apply` to store the skills in Linear. An Automation can use a skill only when the
   skill is shared with the Automation's team, so declare the team in `linear/skills.yaml`:

   ```yaml
   kind: AgentSkill
   name: reconcile
   spec:
     team: ENG
   ```

2. In the team's settings → Automations, create one Automation per skill and set:
   - **Trigger:** the schedule, such as weekdays at 09:00.
   - **Connectors:** only the ones the skill reads. Capture needs Slack, email and meeting notes.
     Remind needs only Slack. Report needs none.
   - **Instructions:** type `/` and pick the skill, then name the scope. For example:
     `/Remind on every team's open issues, posting in #engineering.`
3. If you keep settings as code, declare the Automation in `linear/agent.yaml` too, then run
   `canola complete Automation/remind`.

## Claude Code

Claude Code, or any agent that reads Agent Skills, runs the same skills on a laptop or a server.

1. Run `canola skills` to write the skills to `.claude/skills`.
2. Connect MCP servers for Linear and for every source the skill reads, such as Slack and Gmail.
3. Run a skill once, or on a schedule with cron:

   ```sh
   claude -p "Use the reconcile skill"
   ```

Use this when your Linear plan has no Automations, or to test a change to a skill before you apply
it. A good skill saves nothing on its second run over the same issues.

## CI

`lint` exits with 1 on an error, so CI can fail on it. A configuration repo also runs `plan` on pull
requests and `apply` on `main`:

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

`apply` writes `canola.state.json`. Commit that file after each `apply`, so the next `plan` knows
what Canola last saved.
