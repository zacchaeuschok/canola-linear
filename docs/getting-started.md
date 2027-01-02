# Getting started

Canola finds and fixes problems in a Linear workspace's issues and projects. Its rules say what a
good issue looks like. `canola lint` finds the issues that break them. Agent skills fix them or ask
the right person.

## Prerequisites

- Node.js 22.18 or later.
- A Linear personal API key, from Settings → Security & access.
- To run the skills, either Linear Automations, on Linear's Business and Enterprise plans, or
  Claude Code with MCP servers for Linear and your sources.

## Quick start

See which issues break the rules today. This reads Linear and changes nothing:

```sh
export LINEAR_API_KEY=lin_api_…
npx github:zacchaeuschok/canola-linear lint
```

Then let an agent fix one:

```sh
npx github:zacchaeuschok/canola-linear skills
claude "Use the reconcile skill on ENG-1337"
```

## Configuration

Without a configuration file, every rule is on with its default options. To change that, add
`canola.yaml` to the folder you run Canola from:

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
```

`drift` and `work-in-progress` are names of [rules](rules.md). The first value is the severity:

- `"off"`: turn the rule off. The skills ignore it.
- `"warn"`: turn the rule on. `lint` still exits with 0.
- `"error"`: turn the rule on. `lint` exits with 1.

The object after the severity sets the rule's options. Run `canola skills` or `canola apply` again
after each change, because the skills carry a copy of the rules.

## Set up a configuration repo

A configuration repo pins Canola's version, holds your rules and, optionally, keeps Linear's
settings in git. It is how a team runs Canola every day.

1. Create the repo and install Canola:

   ```sh
   mkdir linear-config && cd linear-config && git init && npm init -y
   npm install github:zacchaeuschok/canola-linear
   ```

2. Add `canola.yaml`, as above.
3. Add `linear/labels.yaml` with a Workstream label for each kind of work the team tracks.
   [Configure](configure.md#workstream-labels) shows the format, and
   [`examples/engineering`](../examples/engineering) has a full set.
4. Add `linear/skills.yaml` to share each skill with the team its Automation will run in.
   [Integrations](integrations.md#linear-automations) shows how.
5. Adopt what already exists, check the plan and apply it:

   ```sh
   npx canola import
   npx canola plan
   npx canola apply
   ```

6. Take the steps `plan` lists under "Set by hand", such as pasting the house style and creating
   each Automation. Then record each one:

   ```sh
   npx canola complete Automation/reconcile
   ```

7. Commit everything except `node_modules` and `.claude/skills`.

## Next steps

- Read [Core concepts](core-concepts.md) to see how the parts fit together.
- Adjust the [rules](rules.md) and the other settings in [Configure](configure.md).
- Learn the [command line](command-line-interface.md).
- Schedule the skills with [Integrations](integrations.md).
