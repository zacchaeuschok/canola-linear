# Settings as code

Each resource is a document with a `kind`, a `name` canola tracks it by, and a `spec`. The kind is
a Linear type, and the spec holds that type's own input fields, checked against Linear's schema
before anything is written. `team` and `parent` name other resources and become `teamId` and
`parentId`.

Every kind except `AgentSkill` is declared in `linear/*.yaml`:

- **`Organization`:** `OrganizationUpdateInput`.
- **`Team`:** `TeamUpdateInput`. The name is the team's key, and a new team needs `name` too.
- **`IssueLabel`:** `IssueLabelCreateInput`.
- **`Template`:** `TemplateCreateInput`.
- **`WorkflowState`:** `WorkflowStateCreateInput`.
- **`EmailIntakeAddress`:** `EmailIntakeAddressCreateInput`.
- **`CustomView`:** `CustomViewCreateInput`, plus `preferences`: display options such as `issueGrouping` and `viewOrdering`, saved as the workspace default.
- **`GitAutomationState`:** `GitAutomationStateCreateInput`, with `state` naming a status.
- **`AgentSkill`:** `AgentSkillCreateInput`, read from Canola's `skills/<name>/SKILL.md` and the repo's `.agents/skills/<name>/SKILL.md`, in the Agent Skills standard.
- **Set by hand:** `WorkspaceGuidance` (`text`), `Automation` (`team`, `name`, `trigger`, `instructions`) and `Setting` (`where`, `value`, for any setting Linear's API cannot write).

A skill's `metadata.title` and `metadata.team` become the Linear skill's title and team. A team's
Automations can use only skills shared with that team, so a configuration repo shares Canola's
skills with a manifest that adds the team:

```yaml
kind: AgentSkill
name: reconcile
spec:
  team: ENG
```

Canola ends every skill it applies, the repo's own included, with the enabled rules and the
protocol. A repo skill cannot share a name with one of Canola's.

Linear's API cannot write workspace guidance, Automations or some settings, so canola versions them and tells a
person what to do. `plan` lists each one that is new or changed in the repo, with step-by-step
instructions. Once the steps are done, `canola complete <address>` records it, and plans stop
listing it until the repo changes it again. The API can read Automations, so `complete` refuses
one that is not in Linear yet, and `plan` lists it again if it is deleted.

## The configuration repo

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
