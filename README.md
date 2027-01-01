# Canola

Canola is ESLint for a Linear workspace, run like a Kubernetes controller. Rules say what a
well-kept issue or project looks like. Agent skills read what the team says in chat, meetings,
email and pull requests, fix what the rules allow them to fix, and ask a person about the rest.

## Try it

```sh
export LINEAR_API_KEY=lin_api_…                  # Linear → Settings → Security & access
npx github:zacchaeuschok/canola-linear lint      # reads Linear, changes nothing
npx github:zacchaeuschok/canola-linear skills    # writes the skills to .claude/skills
claude "Use the reconcile skill on ENG-123"
```

```
ENG-1337   error  starts with "Rotate", not one of Decide, Ship, Fix, Secure, Submit, Meet  title-verb
Sam Lee    warn   has 6 issues started, over 2: ENG-1330, ENG-1329, …                        work-in-progress

21 problems (17 errors, 4 warnings) in 87 open issues
```

## Rules

Each rule is a file in `rules/<id>.md`, in the shape of an ESLint rule: a description, default
options, and text the agent reads, with `{{option}}` filled in. A rule is one of two kinds, as in
ESLint:

- **Fixable.** A skill fixes it by saving, the way `eslint --fix` applies fixes. Example:
  `title-verb`, `owner`, `workstream`, `project-update`.
- **Has suggestions.** The fix needs a person's choice, so a skill asks and never saves it. Example:
  `stuck`, `overdue`, `work-in-progress`, `missed-target`, `emerging-work`.

A team turns rules on in `canola.yaml`, the way `eslint.config.js` does. Without one,
`configs/recommended.yaml` applies. A config can extend Canola's `recommended` or a `.yaml` file
beside it, and later settings replace earlier ones:

```yaml
extends: recommended
rules:
  drift: off
  work-in-progress: [warn, { max: 3 }]
  title-verb: [error, { verbs: { Ship: we deliver something new., Fix: we repair what broke. } }]
```

Severity means what it means in ESLint: `off` turns a rule off, and `error` makes `lint` exit with 1.
Skills follow every rule that is on.

`lint` checks the rules a program can check without judgement: titles, Workstream labels, owners,
due dates and work in progress. The skills check all of them.

## Skills

The skills play the parts of ESLint's processor, fixer and formatters:

- `capture` is the processor. It reads a window of messages, emails, meeting notes and pull requests,
  such as the last 70 minutes, attaches each statement about work to the issue it describes, files
  new work in Triage, and runs `reconcile` on the issues that changed.
- `reconcile` is the fixer. It admits or declines issues in Triage, sets each issue's fields from
  what its sources say now, fixes what the fixable rules report, and drafts the next message for
  stuck work.
- `report` fixes projects: it adds issues to projects, creates, merges, completes and cancels them,
  and posts each project's update. The update is the formatter for that project's suggestions.
- `remind` (beta) is the formatter for the team: one chat message a day asking each person about at
  most three issues the `overdue` and `stuck` rules report. It saves the replies in the thread.
  Reconcile no longer comments on stuck issues, so with Remind off nobody is asked about them.
- `brief` (beta) is the formatter for one person: each working morning, their decisions, the replies
  others wait on, meetings, emerging work, drift, load and risks. It changes nothing in Linear.

## Protocol

Rules say what the workspace should look like. The protocol, `skills/protocol.md`, says how to save
it. ESLint fixes a file one person owns; a Linear workspace has many writers at once (people, Git
automations, integrations and Canola), as a Kubernetes cluster does. The protocol borrows
Kubernetes' answers:

- Each field has one owner. Canola records the values it saved in a "Canola saved" line and changes
  a field only while it still holds that value, as server-side apply records field managers. A
  person's edit wins, like an inline `eslint-disable`.
- New work enters through Triage, and only Reconcile admits it, as an admission controller does.
  The Workstream labels' descriptions are the admission policy.
- Each run reads the current state and saves only what differs, so a second run saves nothing.
- A change that takes several saves starts with the one that lets the next run find it.
- Sources are read-only.

Every skill ends with the team's enabled rules, then the protocol.

## Where the skills run

- In Linear, an Automation starts Linear's agent with the skill. `apply` stores the skills.
- On a laptop or a server, `claude -p "Use the reconcile skill"` or Codex on a schedule.
  `canola skills` writes the skills, with the rules and the workspace guidance, to
  `.claude/skills`. The session needs MCP servers for Linear, chat, email and meeting notes.

To check a change to a skill, run it twice over the same scope: the second run must save nothing.
Change a field by hand, then run Reconcile: it must leave the field alone.

## What is stable

- Stable: the protocol, the rules, `lint`, Capture, Reconcile and Report, and `plan`/`apply` for
  labels, views, templates, statuses and team settings.
- Beta: Remind and Brief, and the parts of `plan` that list steps to take by hand (workspace
  guidance, Automations, settings the API cannot write).
- Depends on Linear's own betas: Linear Agent and Automations. Linear lists Automations for Business
  and Enterprise plans. On another plan, run the skills on a schedule outside Linear.

When Linear ships a feature that does a skill's job, such as its Triage and Project Autopilots,
the skill shrinks to the rules Linear's feature does not follow. Backlog that nobody touches is
already Linear's job: set the team's `autoClosePeriod` (months) in its Team manifest.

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
canola.yaml              optional: which rules are on, with their options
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
files and ends every skill with the enabled rules and the protocol. `src/rules.ts` reads the rules and the team's config,
writes the Rules section, and holds the checks `lint` runs. `src/linear/issues.ts` reads the open issues. `skills/` holds Canola's skills and the protocol, `rules/` the rules and `configs/` the recommended config.
