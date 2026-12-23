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
| `Organization` | `OrganizationUpdateInput` | `linear/*.yaml` |
| `Team` | `TeamUpdateInput` | `linear/*.yaml` |
| `IssueLabel` | `IssueLabelCreateInput` | `linear/*.yaml` |
| `Template` | `TemplateCreateInput` | `linear/*.yaml` |
| `WorkflowState` | `WorkflowStateCreateInput` | `linear/*.yaml` |
| `EmailIntakeAddress` | `EmailIntakeAddressCreateInput` | `linear/*.yaml` |
| `GitAutomationState` | `GitAutomationStateCreateInput`, with `state` naming a status | `linear/*.yaml` |
| `AgentSkill` | `AgentSkillCreateInput` | `.agents/skills/<name>/SKILL.md`, the Agent Skills standard |
| `WorkspaceGuidance` | `text` | `linear/*.yaml`, set by hand |
| `Setting` | `where`, `value` | `linear/*.yaml`, set by hand: any setting Linear's API cannot write |
| `Automation` | `team`, `name`, `trigger`, `instructions` | `linear/*.yaml`, set by hand |

A skill's `metadata.title` and `metadata.team` become the Linear skill's title and team. The same
files are where Linear's cloud coding agent looks for skills.

Linear's API cannot write workspace guidance, Automations or some settings, so canola versions them and tells a
person what to do. `plan` lists each one that is new or changed in the repo, with step-by-step
instructions. Once the steps are done, `canola complete <address>` records it, and plans stop
listing it until the repo changes it again. The API can read Automations, so `complete` refuses
one that is not in Linear yet, and `plan` lists it again if it is deleted.

## Admission policy

Anything can reach a team's Triage: Slack, email intake, meeting notes, people. The Workstream
label group decides what the team keeps, the way an admission policy decides what a Kubernetes
API server accepts. Each label's description says what it covers, what is tracked and what is
not, and an agent skill such as `examples/engineering/.agents/skills/triage` admits an issue
only when it fits one Track rule and no Not rule. Everything else is declined to Canceled with
the rule it failed. A team that tracks only product work starts from `examples/engineering`; a
team that tracks the whole company adds workstreams for partners, funding, hiring and the rest.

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
npx canola complete Automation/sort   # after taking the steps plan listed
```

`+` creates, `~` updates, `!` is a step to take by hand. A resource someone changed in Linear shows as
drift, and `apply` restores the repo's version. Canola never deletes.

In CI, run `plan` on pull requests, and on merges to `main` run `apply` and commit
`canola.state.json`.

## Code

`src/engine` plans and applies resources through providers and knows nothing about Linear.
`src/linear` holds one provider per Linear type, using `@linear/sdk`. `src/manifests.ts` reads the
files.
