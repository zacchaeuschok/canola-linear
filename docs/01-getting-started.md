# Getting started

Setup takes five minutes and changes nothing in Linear. You end with a list of every problem in
your open issues and one command that fixes the first.

1. [Requirements](#requirements)
2. [Agent setup](#agent-setup)
3. [Plugin setup](#plugin-setup)
4. [Command-line setup](#command-line-setup)
5. [Team setup](#team-setup)
6. [Troubleshooting](#troubleshooting)
7. [Agent instructions](#agent-instructions)

## Requirements

- **Node.js 22.18 or later:** check with `node --version`.
- **Linear personal API key:** create one in Linear under Settings → Security & access. Canola
  acts as you. Linear records its changes under your name.
- **Claude Code or Codex:** runs the skills on your laptop.

## Agent setup

A coding agent can run every step except one. Paste this into Claude Code, Codex or Cursor:

```text
Set up Canola for my Linear workspace. Read
https://raw.githubusercontent.com/zacchaeuschok/canola-linear/main/docs/01-getting-started.md
and follow "Agent instructions" exactly. Stop and tell me when a step needs me.
```

The agent stops and asks you to create the API key. It never asks you to paste the key into the
chat.

## Plugin setup

The plugin is the fastest way to see one skill work. It needs no API key.

1. **Install:** run `/plugin install canola --marketplace zacchaeuschok/canola-linear` in Claude
   Code.
2. **Sign in:** approve Linear's sign-in when `/mcp` asks.
3. **Try:** ask `Use canola:reconcile on ENG-1337`.

## Command-line setup

The command line lints your whole workspace and writes a `canola.yaml` you can change.

1. **Key:** set it in the terminal you will use.

   ```sh
   export LINEAR_API_KEY=lin_api_…
   ```

2. **Init:** run it in an empty folder, or in your team's configuration repo.

   ```sh
   npx github:zacchaeuschok/canola-linear init
   ```

   ```
   ✓ Signed in to Acme as Sam Lee
   ✓ Wrote canola.yaml, listing every rule and its options
   ✓ Wrote 5 skills to .claude/skills
   ✓ Found 23 problems in 84 open issues

   Next:
     npx github:zacchaeuschok/canola-linear lint
     claude "Use the reconcile skill on ENG-1337"
   ```

3. **Lint:** list every problem.

   ```
   ENG-1337   error  starts with "Rotate", not one of Decide, Ship, Fix, Secure, Submit, Meet  title-verb
   Sam Lee    warn   has 6 issues started, over 2: ENG-1330, ENG-1329, …                        work-in-progress

   23 problems (15 errors, 8 warnings) in 84 open issues
   ```

4. **Fix:** run the Claude command `init` printed. Claude Code asks before each save to Linear,
   unless you have allowed its Linear tools.

`init` writes only what is missing. Run it again to see where setup stands.

## Team setup

A team keeps Canola in a configuration repo. The repo pins Canola's version and holds the team's
rules. Git gives each change a review and a history. Automations then run the skills every day.

One person needs only a folder. Git is optional, and these steps work the same without it.

1. **Repo:** create it and install Canola.

   ```sh
   mkdir linear-config && cd linear-config && git init && npm init -y
   npm install github:zacchaeuschok/canola-linear
   npx canola init
   ```

2. **Workstream labels:** add a set to each team. They say which work Canola admits from Triage.
   [`examples/engineering`](../examples/engineering) has a set to copy into `linear/`.
3. **Skill teams:** share each skill with the team that runs it, in `linear/skills.yaml`.
   [Integrations](07-integrations.md#linear-automations) shows the format.
4. **Apply:** adopt what exists, check the plan, then apply it.

   ```sh
   npx canola import
   npx canola plan
   npx canola apply
   ```

5. **Manual steps:** take the steps `plan` lists under "Set by hand", such as creating each
   Automation. Record each one with `npx canola complete Automation/reconcile`.
6. **Commit:** commit everything except `node_modules` and `.claude/skills`.

## Troubleshooting

- **`LINEAR_API_KEY is not set`:** create the key and export it in the same terminal.
- **`Linear refused LINEAR_API_KEY`:** the key is revoked or mistyped. Create a new one.
- **`! ENG has no Workstream labels`:** add them before you run Reconcile. Without them, Reconcile
  declines every issue in that team's Triage.
- **Automation cannot find a skill:** the skill is not shared with the Automation's team. Add it to
  `linear/skills.yaml` and run `canola apply`.

## Agent instructions

Follow these steps in order. Never ask the user to paste the API key into the chat.

1. **Node:** run `node --version`. Require 22.18 or later.
2. **Key:** run `[ -n "$LINEAR_API_KEY" ] && echo set`. If the key is not set, stop. Tell the user
   to create a personal API key in Linear under Settings → Security & access. Ask them to run
   `export LINEAR_API_KEY=…` in this terminal. Wait until they confirm.
3. **Init:** run `npx github:zacchaeuschok/canola-linear init` in the folder the user chose. It
   changes nothing in Linear.
4. **Warnings:** report each line of `init`'s output that starts with `!`. Do not run Reconcile on
   a team with no Workstream labels.
5. **Lint:** run `npx github:zacchaeuschok/canola-linear lint`. Summarise the problems by rule,
   with a count for each.
6. **Fix:** offer to fix the issue `init` named with the reconcile skill. Show the user each
   change. Save it to Linear only after they agree.
