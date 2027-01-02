# Command line

## Run the command

Run Canola from the folder that holds your `canola.yaml`:

```sh
npx github:zacchaeuschok/canola-linear <command>
```

In a configuration repo that lists Canola in `package.json`, `npx canola <command>` runs the
pinned version.

Every command except `skills` reads Linear. Set `LINEAR_API_KEY` to a personal API key, from
Linear's Settings → Security & access. The key acts as you, so Linear records its changes under
your name.

## Options

- `--root <path>`: the folder that holds `canola.yaml`, `linear/` and `.agents/skills/`. Default:
  the current folder.

## Commands

### `lint`

Lists the problems in every open issue. It reads issues in any status except Triage, Done,
Canceled and Duplicate, and runs the rules that have a check in code. It changes nothing.

```
ENG-1337   error  starts with "Rotate", not one of Decide, Ship, Fix, Secure, Submit, Meet  title-verb

23 problems (15 errors, 8 warnings) in 84 open issues
```

Each line shows the issue or person, the severity, the message and the rule. `lint` exits with 1
when any problem is an error, and with 0 otherwise.

### `skills [folder]`

Writes every skill to `folder/<name>/SKILL.md`. The default folder is `.claude/skills` under the
root, where Claude Code finds skills. Each skill ends with the enabled rules, the protocol and the
workspace guidance, as [Core concepts](core-concepts.md#how-rules-reach-a-skill) describes. It
includes your own skills from `.agents/skills/`. It needs no API key.

### `import`

Adopts settings that already exist in Linear and match one in `linear/*.yaml` by name. It records
each one in `canola.state.json` and changes nothing in Linear. Run it once, before the first
`apply`, so Canola updates your existing labels and teams instead of creating copies.

### `plan`

Shows what `apply` would change, one line per setting:

- `+` Canola will create it.
- `~` Canola will update it. A setting someone changed in Linear shows here as drift.
- `!` A person must set it by hand. The steps follow under "Set by hand".

`plan` also checks every setting against Linear's schema. It lists each fault it finds and exits
with 1.

### `apply`

Changes Linear to match the repo and records each change in `canola.state.json`. It stores the
skills in Linear, with the rules written into them. It stops before writing anything when `plan`
finds a fault. Canola never deletes anything in Linear.

### `complete <address>`

Records that a person took the steps `plan` listed for a setting the API cannot write, such as
`Automation/remind` or `WorkspaceGuidance/house-style`. `plan` stops listing it until the repo
changes it. For an Automation, `complete` checks that it exists in Linear first.
