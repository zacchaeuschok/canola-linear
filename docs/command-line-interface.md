# Command line

```sh
npx github:zacchaeuschok/canola-linear <command>
```

In a configuration repo that lists Canola in `package.json`, `npx canola <command>` runs the pinned
version.

- **`LINEAR_API_KEY`:** a Linear personal API key. Every command except `skills` needs it.
- **`--root <path>`:** the folder that holds `canola.yaml`, `linear/` and `.agents/skills/`.
  Default: the current folder.

Each command's icon says what it changes:

- 👀 reads only.
- 📝 writes files in your folder.
- ✏️ writes to Linear.

## 📝 `init`

Sets Canola up in a folder and shows what to run next.

- Checks that Linear accepts your key, and names the workspace.
- Writes `canola.yaml` with every rule listed, unless one exists.
- Writes the skills to `.claude/skills`.
- Counts the problems `lint` finds.
- Warns about each team with no Workstream labels.

It writes only what is missing, so running it again reports where setup stands.

## 📝 `plugin [folder]`

Writes the skills as a plugin, by default to `plugin/`.

- The plugin holds the five skills, with your rules, and the Linear MCP server.
- It has manifests for Agent Plugins, Claude Code and Codex.
- A team can run it in its configuration repo and install its own plugin from there.

This repo's `plugin/` is built with the recommended rules. CI fails when it is out of date.

## 👀 `lint`

Lists the problems in every open issue outside Triage. It runs the 🔍 rules, the ones with a check
in code.

```
ENG-1337   error  starts with "Rotate", not one of Decide, Ship, Fix, Secure, Submit, Meet  title-verb

23 problems (15 errors, 8 warnings) in 84 open issues
```

- Each line shows the issue or person, the severity, the message and the rule.
- It exits with 1 when any problem is an error. CI can fail on it.

## 📝 `skills [folder]`

Writes every skill to `folder/<name>/SKILL.md`, for Claude Code.

- The default folder is `.claude/skills`.
- Each skill ends with the enabled rules, the protocol and your workspace guidance.
- It includes your own skills from `.agents/skills/`.
- It needs no API key.

## 📝 `import`

Adopts settings that already exist in Linear and match one in `linear/*.yaml` by name.

- It records each one in `canola.state.json`.
- It changes nothing in Linear.
- Run it once before the first `apply`, so Canola updates your labels instead of creating copies.

## 👀 `plan`

Shows what `apply` would change, one line per setting:

- `+` Canola will create it.
- `~` Canola will update it. A setting someone changed in Linear shows here.
- `!` A person must set it by hand. The steps follow under "Set by hand".

It checks every setting against Linear's schema. It lists each fault and exits with 1.

## ✏️ `apply`

Changes Linear to match the repo.

- It stores the skills in Linear, with the rules written into them.
- It records each change in `canola.state.json`. Commit that file.
- It writes nothing when `plan` finds a fault.
- It never deletes anything in Linear.

## 📝 `complete <address>`

Records that a person took the steps `plan` listed, such as `Automation/remind`. `plan` stops
listing it until the repo changes it. For an Automation, it first checks that the Automation
exists in Linear.
