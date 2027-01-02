# Command line

The `canola` command builds the skills, lints your issues and keeps Linear's settings in git.

```sh
npx github:zacchaeuschok/canola-linear <command>
```

In a configuration repo that lists Canola in `package.json`, `npx canola <command>` runs the pinned
version. [Configure](03-configure.md#command-line-settings) describes `LINEAR_API_KEY` and
`--root`.

1. [init](#init)
2. [lint](#lint)
3. [skills](#skills)
4. [plugin](#plugin)
5. [import](#import)
6. [plan](#plan)
7. [apply](#apply)
8. [complete](#complete)

## init

`init` sets Canola up in a folder and names the next command to run. It changes nothing in Linear.

- **Key:** checks your key with Linear and names the workspace.
- **Rules:** writes `canola.yaml` with every rule listed, unless one exists.
- **Skills:** writes the built skills to `.claude/skills`.
- **Problems:** counts the problems `lint` finds.
- **Warnings:** names each team with no Workstream labels.

`init` writes only what is missing. Run it again to see where setup stands.

## lint

`lint` lists the problems in every open issue outside Triage. It runs the seven rules that have a
check in code. It changes nothing.

```
ENG-1337   error  starts with "Rotate", not one of Decide, Ship, Fix, Secure, Submit, Meet  title-verb

23 problems (15 errors, 8 warnings) in 84 open issues
```

Each line shows the issue or person, the severity, the message and the rule. `lint` exits with 1
when any problem is an error. CI can fail on it.

## skills

`skills [folder]` writes every built skill to `folder/<name>/SKILL.md`, for Claude Code. It needs
no API key.

- **Folder:** `.claude/skills` by default.
- **Contents:** each skill ends with the enabled rules, the protocol, the tracker file and your
  workspace guidance.
- **Custom skills:** it includes your skills from `.agents/skills/`.

## plugin

`plugin [folder]` writes the built skills as a plugin, in `plugin/` by default. It needs no API
key.

- **Skills:** the five skills, built with your rules.
- **MCP server:** Linear's, from the tracker file.
- **Manifests:** one each for Agent Plugins, Claude Code and Codex.

A team can build its own plugin in its configuration repo and install it from there. This repo's
`plugin/` uses the recommended rules. CI fails when it is out of date.

## import

`import` adopts settings that already exist in Linear and match one in `linear/*.yaml` by name. It
records each one in `canola.state.json` and changes nothing in Linear. Run it once before the first
`apply`. Canola then updates your labels instead of creating copies.

## plan

`plan` shows what `apply` would change, one line per setting. It changes nothing.

- **`+`:** Canola will create the setting.
- **`~`:** Canola will update the setting. A setting someone changed in Linear shows here.
- **`!`:** a person must make the change by hand. The steps follow under "Set by hand".

`plan` also checks every setting against Linear's schema. It lists each fault and exits with 1.

## apply

`apply` changes Linear to match the repo. It saves nothing when `plan` finds a fault.

- **Skills:** stores the built skills in Linear.
- **State:** records each change in `canola.state.json`. Commit that file.
- **Deletes:** none. Canola never deletes anything in Linear.

## complete

`complete <address>` records that a person took the steps `plan` listed, such as
`Automation/remind`. `plan` stops listing that setting until the repo changes it. For an
Automation, `complete` first checks that it exists in Linear.
