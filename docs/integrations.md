# Integrations

Canola runs in two loops, like ESLint in an editor and in CI:

- ✍️ **The editor loop:** you run one skill on one issue in your agent and watch it. Use it to try
  Canola, change a rule or test a skill.
- ⏰ **The scheduled loop:** a runtime runs each skill every day for the whole team. Linear
  Automations, Claude Managed Agents, Codex cloud and GitHub Actions can all do it.

Both loops run the same skills with the same rules. The protocol lets them save to one workspace at
the same time.

## One working day

With the usual schedule, a team's day runs like this:

- 🕐 **Every hour:** Capture files new work in Triage.
- 🕗 **08:00:** Reconcile admits what is in Triage and saves the 🔧 fixes.
- 🕘 **09:00:** Remind asks people in Slack about late and stuck issues. Brief sends one person
  their morning message.
- 💬 **During the day:** people reply in the Remind thread. Remind saves the answers.
- 📅 **Friday 17:00:** Report updates projects and posts each project's update.
- 🔁 **On every pull request to the configuration repo:** CI runs `canola plan`.

## Linear Automations

An Automation runs Linear's agent with one skill on a schedule. Linear offers Automations on its
Business and Enterprise plans.

1. **Share each skill with the team** that will run it, in `linear/skills.yaml`:

   ```yaml
   kind: AgentSkill
   name: reconcile
   spec:
     team: ENG
   ```

2. **Run `canola apply`** to store the skills in Linear.
3. **Create one Automation per skill** in the team's settings → Automations:
   - **Trigger:** the schedule above.
   - **Connectors:** only what the skill reads. Capture needs Slack, email and meeting notes.
     Remind needs only Slack. Report needs none.
   - **Instructions:** type `/`, pick the skill, then name the scope. For example:
     `/Remind on every team's open issues, posting in #engineering.`
4. **Record it** with `canola complete Automation/remind`, if you keep settings as code.

## Claude Code and Codex

Any agent that reads Agent Skills runs the same skills on a laptop or a server. Use it for the
editor loop, or for the scheduled loop when your plan has no Automations.

1. **Install the skills** one of two ways:
   - the plugin: `/plugin install canola --marketplace zacchaeuschok/canola-linear`, which also
     connects Linear's MCP server;
   - your team's rules: `canola skills` writes them to `.claude/skills`.
2. **Connect MCP servers** for every other source the skill reads, such as Slack and Gmail.
3. **Run a skill** once, or on a schedule with cron:

   ```sh
   claude -p "Use the reconcile skill"
   ```

## CI

`lint` exits with 1 on an error. A configuration repo also runs `plan` on pull requests and
`apply` on `main`:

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

`apply` writes `canola.state.json`. Commit it after each `apply`, so the next `plan` knows what
Canola last saved.
