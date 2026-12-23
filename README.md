# Canola

Canola keeps a Linear team's configuration in a git repo and applies it through Linear's API, the
way Terraform applies infrastructure: `import` adopts what exists, `plan` shows what would change,
and `apply` makes the change and records it in `canola.state.json`.

This repo holds only the tool. Each team keeps its configuration in a repo of its own.

## Resources

Each resource is a document with a `kind`, a `name` canola tracks it by, and a `spec`. The kind is
a Linear type, and the spec holds that type's own input fields, checked against Linear's schema
before anything is written. `team` and `parent` name other resources and become `teamId` and
`parentId`.

| Kind | Spec fields | Declared in |
|---|---|---|
| `Team` | `TeamUpdateInput` | `linear/*.yaml` |
| `IssueLabel` | `IssueLabelCreateInput` | `linear/*.yaml` |
| `Template` | `TemplateCreateInput` | `linear/*.yaml` |
| `AgentSkill` | `AgentSkillCreateInput` | `.agents/skills/<name>/SKILL.md`, the Agent Skills standard |
| `WorkspaceGuidance`, `Automation` | none: Linear's API cannot set these | `linear/*.yaml`, listed as manual steps |

A skill's `metadata.title` and `metadata.team` become the Linear skill's title and team. The same
files are where Linear's cloud coding agent looks for skills.

## Configuration repo

```
linear/*.yaml
.agents/skills/<name>/SKILL.md
canola.state.json        written by canola
package.json             "canola": "github:zacchaeuschok/canola-linear#<commit>"
```

```sh
export LINEAR_API_KEY=lin_api_…   # a personal API key: skills and labels are managed by members
npx canola import                 # once: adopt what already exists
npx canola plan
npx canola apply
```

`+` creates, `~` updates, `!` is a manual step. A resource someone changed in Linear shows as
drift, and `apply` restores the repo's version. Canola never deletes.

In CI, run `plan` on pull requests, and on merges to `main` run `apply` and commit
`canola.state.json`.

## Code

`src/engine` plans and applies resources through providers and knows nothing about Linear.
`src/linear` holds one provider per Linear type, using `@linear/sdk`. `src/manifests.ts` reads the
files.
