# Canola

Canola keeps a Linear workspace matching the work its team discusses in chat, meetings and pull
requests. It has two parts:

- Four agent skills, Capture, Reconcile, Remind and Report, that Linear's agent or a laptop session runs.
  Every skill ends with the protocol, the rules each writer follows when it saves to Linear.
- A tool that keeps a team's Linear configuration in a git repo and applies it through Linear's
  API, the way Terraform applies infrastructure: `import` adopts what exists, `plan` shows what
  would change, and `apply` makes the change and records it in `canola.state.json`.

This repo holds the skills, the protocol and the tool. Each team keeps its configuration in a repo
of its own.

## Resources

Each resource is a document with a `kind`, a `name` canola tracks it by, and a `spec`. The kind is
a Linear type, and the spec holds that type's own input fields, checked against Linear's schema
before anything is written. `team` and `parent` name other resources and become `teamId` and
`parentId`.

| Kind | Spec fields | Declared in |
|---|---|---|
| `Organization` | `OrganizationUpdateInput` | `linear/*.yaml` |
| `Team` | `TeamUpdateInput`; the name is the team's key, and a new team needs `name` too | `linear/*.yaml` |
| `IssueLabel` | `IssueLabelCreateInput` | `linear/*.yaml` |
| `Template` | `TemplateCreateInput` | `linear/*.yaml` |
| `WorkflowState` | `WorkflowStateCreateInput` | `linear/*.yaml` |
| `EmailIntakeAddress` | `EmailIntakeAddressCreateInput` | `linear/*.yaml` |
| `CustomView` | `CustomViewCreateInput`, plus `preferences`: display options such as `issueGrouping` and `viewOrdering`, saved as the workspace default | `linear/*.yaml` |
| `GitAutomationState` | `GitAutomationStateCreateInput`, with `state` naming a status | `linear/*.yaml` |
| `AgentSkill` | `AgentSkillCreateInput` | Canola's `skills/<name>/SKILL.md`, and the repo's `.agents/skills/<name>/SKILL.md`, in the Agent Skills standard |
| `WorkspaceGuidance` | `text` | `linear/*.yaml`, set by hand |
| `Setting` | `where`, `value` | `linear/*.yaml`, set by hand: any setting Linear's API cannot write |
| `Automation` | `team`, `name`, `trigger`, `instructions` | `linear/*.yaml`, set by hand |

A skill's `metadata.title` and `metadata.team` become the Linear skill's title and team. A team's
Automations can use only skills shared with that team, so a configuration repo shares Canola's
skills with a manifest that adds the team:

```yaml
kind: AgentSkill
name: reconcile
spec:
  team: ENG
``` Canola adds `skills/protocol.md` to the end of every skill
it applies, the repo's own included. A repo skill cannot share a name with one of Canola's.

Linear's API cannot write workspace guidance, Automations or some settings, so canola versions them and tells a
person what to do. `plan` lists each one that is new or changed in the repo, with step-by-step
instructions. Once the steps are done, `canola complete <address>` records it, and plans stop
listing it until the repo changes it again. The API can read Automations, so `complete` refuses
one that is not in Linear yet, and `plan` lists it again if it is deleted.

## Skills

Each skill supplies the judgements for one kind of record. The protocol covers everything else.

- `capture` takes a window of messages and meeting notes, such as the last 70 minutes. It attaches
  each statement about work to the issue it describes, found by the source's URL and then by
  search, or files new work in Triage. It then runs `reconcile` on the issues that changed, and
  stops early when the window is empty, so frequent runs stay cheap.
- `reconcile` takes every open issue, Triage included, or the issues Capture names. It admits or
  declines issues in Triage and sets each issue's fields from what its sources say now. Over
  every open issue, it also checks new issues that skipped Triage and moves stuck work forward.
- `remind` takes every open issue. It posts one message a day in one chat channel, asking each
  person about at most three issues that are overdue, due soon or stalled, after checking their pull
  requests. It saves the replies in the thread to Linear. It is the only skill that posts in chat.
- `report` takes every project. It adds issues to projects, creates, merges, completes and cancels
  projects, and posts each project's weekly update.

The protocol in `skills/protocol.md` has six rules: the issue is the key, and sources are linked
by their normalised URL; Canola changes a field only when it is empty or still holds the value
Canola last saved, recorded in a "Canola saved" line in the Agent notes; only Reconcile admits;
each run reads the current state and saves only what differs; a change that takes several saves
starts with the save that lets the next run find it; and sources are read-only.

The Workstream label group is the admission policy. Each label's description says what it covers,
what is tracked and what is not, and Reconcile admits an issue only when it fits one Track rule
and no Not rule. `examples/engineering` tracks only product work; a team that tracks the whole
company adds workstreams for customers, funding, hiring and the rest.

Each skill runs in two places with the same text:

- In Linear, an Automation starts the agent with the skill and a scope. `apply` stores the skills.
- On a laptop, a person or a scheduled command starts Claude Code or Codex, for example
  `claude -p "Use the reconcile skill on ENG-123"`. `canola skills` writes the skills, with the
  workspace guidance, to `.claude/skills`. The session needs MCP servers for Linear, chat and meeting
  notes.

To check that a change to a skill keeps it conforming, run it twice over the same scope: the
second run must save nothing. Run it on a laptop, then in Linear: the Linear run must save
nothing. Change a field by hand, then run Reconcile: it must leave the field alone.

## Configuration repo

```
linear/*.yaml
.agents/skills/<name>/SKILL.md   optional: skills of the team's own
canola.state.json        written by canola
.claude/skills/          written by canola skills; git-ignored
package.json             "canola": "github:zacchaeuschok/canola-linear#<commit>"
```

```sh
export LINEAR_API_KEY=lin_api_…   # a personal API key: skills and labels are managed by members
npx canola import                 # once: adopt what already exists
npx canola plan
npx canola apply
npx canola complete Automation/capture   # after taking the steps plan listed
npx canola skills                 # write the skills for laptop sessions
```

`+` creates, `~` updates, `!` is a step to take by hand. A resource someone changed in Linear shows as
drift, and `apply` restores the repo's version. Canola never deletes.

In CI, run `plan` on pull requests, and on merges to `main` run `apply` and commit
`canola.state.json`.

## Code

`src/engine` plans and applies resources through providers and knows nothing about Linear.
`src/linear` holds one provider per Linear type, using `@linear/sdk`. `src/manifests.ts` reads the
files and adds the protocol to every skill. `skills/` holds Canola's skills and the protocol.
