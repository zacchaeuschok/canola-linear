# Canola

Canola keeps a Linear workspace matching what a team says in chat, meetings, email and pull
requests. It is built like three tools developers already know:

- **Rules, like ESLint's.** `skills/protocol.md` says what a well-kept workspace looks like and how
  every writer saves to it without undoing another. `canola lint` checks the rules a program can
  check, and the skills fix the rest.
- **Controllers, like Kubernetes'.** Each skill reads the current state, compares it with what
  the sources say, and saves only the difference. Run one twice and the second run saves nothing.
  Linear's agent or a laptop session runs them, with the same text.
- **Settings as code, like Terraform.** Optional. `plan` and `apply` keep a team's labels, views,
  templates and statuses in a git repo.

## Try it

```sh
export LINEAR_API_KEY=lin_api_…             # Linear → Settings → Security & access
npx github:zacchaeuschok/canola-linear lint  # reads Linear, changes nothing
npx github:zacchaeuschok/canola-linear skills  # writes the skills to .claude/skills
claude "Use the reconcile skill on ENG-123"
```

`lint` needs no configuration. The skills need MCP servers for Linear and, for Capture and Brief,
chat, email and meeting notes.

## What is stable

- Stable: the protocol, `lint`, Capture, Reconcile and Report, and `plan`/`apply` for labels,
  views, templates, statuses and team settings.
- Beta: Remind and Brief, and the parts of `plan` that list steps to take by hand (workspace
  guidance, Automations, settings the API cannot write). Their wording may change between commits.
- Depends on Linear's own betas: Linear Agent and Automations. Linear lists Automations for
  Business and Enterprise plans. On another plan, run the skills from a laptop on a schedule instead.

When Linear ships a feature that does a skill's job, such as its Triage and Project Autopilots,
the skill shrinks to the rules Linear's feature does not follow, and the rest is deleted.

## Skills

Each skill supplies the judgements for one kind of record. The protocol covers everything else.

- `capture` takes a window of messages and meeting notes, such as the last 70 minutes. It attaches
  each statement about work to the issue it describes, found by the source's URL and then by
  search, or files new work in Triage. It then runs `reconcile` on the issues that changed, and
  stops early when the window is empty, so frequent runs stay cheap.
- `reconcile` takes every open issue, Triage included, or the issues Capture names. It admits or
  declines issues in Triage and sets each issue's fields from what its sources say now. Over
  every open issue, it also checks new issues that skipped Triage and moves stuck work forward.
- `brief` (beta) takes one person. Each working morning it posts what only they can move today:
  decisions, replies others wait on, meetings, risks, work that is becoming a commitment nobody
  named, and too much work started at once. It changes nothing in Linear.
- `remind` (beta) takes every open issue. It posts one message a day in one chat channel, asking each
  person about at most three issues that are overdue, due soon or stalled, after checking their pull
  requests. It saves the replies in the thread to Linear. Remind and Brief are the only skills that post in chat.
- `report` takes every project. It adds issues to projects, creates, merges, completes and cancels
  projects, and posts each project's weekly update.

The protocol in `skills/protocol.md` has six rules: the issue is the key, and sources are linked
by their normalised URL; Canola changes a field only when it is empty or still holds the value
Canola last saved, recorded in a "Canola saved" line in the Agent notes; only Reconcile admits;
each run reads the current state and saves only what differs; a change that takes several saves
starts with the save that lets the next run find it; and sources are read-only.

Work piles up faster than anyone finishes it, so the skills keep the pile honest rather than
complete:

- Reconcile admits only work that fits a Workstream, and Brief asks which started work to pause
  when a person has more than two issues started.
- Report never extends a missed target date quietly. It asks the lead to cut scope, set a new date
  or cancel. A probe, a project that explores before anyone commits, gets a date to decide by.
- Brief names work that is becoming a commitment nobody named, and projects that stopped moving,
  and asks one question about each. It never creates anything.
- Backlog that nobody touches should expire. Linear does this itself: set the team's
  `autoClosePeriod` (months) in its Team manifest. Canola saves only what differs, so it never
  keeps a quiet issue alive.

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

## Settings as code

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
files and adds the protocol to every skill. `src/lint.ts` checks open issues against the protocol's
Titles rule and the Workstream and assignee rules, reading the verbs and the length from the protocol. `skills/` holds Canola's skills and the protocol.
