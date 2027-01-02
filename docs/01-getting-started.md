# Getting started

Set up takes five minutes and changes nothing in Linear. At the end you see every problem in your
open issues, and one command that fixes the first.

## Before you start

- **Node.js 22.18 or later.** Check with `node --version`.
- **A Linear personal API key.** Create one in Linear under Settings → Security & access →
  Personal API keys. Canola acts as you, so Linear records its changes under your name.
- **Claude Code**, to run the skills on your laptop. Linear Automations can run them later for the
  whole team.

## 🤖 Set up with your coding agent

Paste this into Claude Code, Codex or Cursor:

```text
Set up Canola for my Linear workspace. Read
https://raw.githubusercontent.com/zacchaeuschok/canola-linear/main/docs/01-getting-started.md
and follow "For coding agents" exactly. Stop and tell me when a step needs me.
```

The agent runs every step it can. It stops for the one thing only you can do: creating the API key.

## 🧩 Try one skill with the plugin

The fastest way to see Canola work needs no API key:

1. **Install the plugin** in Claude Code:

   ```text
   /plugin install canola --marketplace zacchaeuschok/canola-linear
   ```

2. **Sign in to Linear** when `/mcp` asks.
3. **Run one skill on one issue:** `Use canola:reconcile on ENG-1337`.

## 🧑‍💻 Set up yourself

1. **Set your key** in the terminal you will use:

   ```sh
   export LINEAR_API_KEY=lin_api_…
   ```

2. **Run `init`** in an empty folder, or in your team's configuration repo:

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

3. **See every problem** with `lint`:

   ```
   ENG-1337   error  starts with "Rotate", not one of Decide, Ship, Fix, Secure, Submit, Meet  title-verb
   Sam Lee    warn   has 6 issues started, over 2: ENG-1330, ENG-1329, …                        work-in-progress

   23 problems (15 errors, 8 warnings) in 84 open issues
   ```

4. **Fix one issue** with the command `init` printed. Claude Code asks before each save to Linear,
   unless you have allowed its Linear tools.

`init` only writes what is missing. Run it again at any time to see where setup stands.

## 👥 Set it up for your team

A configuration repo pins Canola's version and holds the team's rules. Automations then run the
skills every day.

1. **Create the repo and install Canola:**

   ```sh
   mkdir linear-config && cd linear-config && git init && npm init -y
   npm install github:zacchaeuschok/canola-linear
   npx canola init
   ```

2. **Add Workstream labels** to each team. They say which work Canola admits from Triage.
   [`examples/engineering`](../examples/engineering) has a full set to copy into `linear/`.
3. **Share the skills** with the team that will run them, in `linear/skills.yaml`.
   [Integrations](07-integrations.md#linear-automations) shows the format.
4. **Check and apply:**

   ```sh
   npx canola import   # adopt the labels and teams you already have
   npx canola plan     # see what would change
   npx canola apply    # store the skills and labels in Linear
   ```

5. **Take the steps `plan` lists** under "Set by hand", such as creating each Automation. Then
   record each one with `npx canola complete Automation/reconcile`.
6. **Commit** everything except `node_modules` and `.claude/skills`.

## 🩺 Troubleshooting

- **`LINEAR_API_KEY is not set`:** create the key and export it in the same terminal.
- **`Linear refused LINEAR_API_KEY`:** the key was revoked or mistyped. Create a new one.
- **`! ENG has no Workstream labels`:** add them before you run Reconcile. Without them, Reconcile
  declines every issue in that team's Triage.
- **An Automation cannot find a skill:** the skill is not shared with the Automation's team. Add
  it to `linear/skills.yaml` and run `canola apply`.

## For coding agents

Follow these steps in order. Never ask the user to paste the API key into the chat.

1. **Check Node.** Run `node --version`. Require 22.18 or later.
2. **Check the key.** Run `[ -n "$LINEAR_API_KEY" ] && echo set`. If it is not set, stop. Tell the
   user to create a personal API key in Linear under Settings → Security & access, and to run
   `export LINEAR_API_KEY=…` in this terminal. Wait until they confirm.
3. **Run `npx github:zacchaeuschok/canola-linear init`** in the folder the user chose, or in the
   current folder. It changes nothing in Linear.
4. **Read every line `init` prints.** Report each line that starts with `!` to the user. Do not
   run Reconcile on a team that has no Workstream labels.
5. **Run `npx github:zacchaeuschok/canola-linear lint`.** Summarise the problems by rule, with a
   count for each.
6. **Offer to fix the issue `init` named** with the reconcile skill. Show the user each change and
   save it to Linear only after they agree.
