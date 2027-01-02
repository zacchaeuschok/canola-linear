# Settings as code

A configuration repo can declare Linear's settings in `linear/*.yaml`. `canola plan` shows what
would change. `canola apply` changes Linear to match. Canola never deletes anything.

1. [Manifests](#manifests)
2. [Kinds](#kinds)
3. [Skills](#skills)
4. [Manual settings](#manual-settings)
5. [Repo layout](#repo-layout)

## Manifests

Each setting is one YAML document with three fields:

- **`kind`:** the Linear type, such as `IssueLabel`.
- **`name`:** the name Canola tracks the setting by.
- **`spec`:** the type's own input fields. Canola checks them against Linear's schema before it
  saves anything.

In a spec, `team` and `parent` name other settings. Canola turns them into `teamId` and `parentId`.

## Kinds

Each kind takes the fields of one Linear input type:

- **`Organization`:** `OrganizationUpdateInput`.
- **`Team`:** `TeamUpdateInput`. The name is the team's key. A new team also needs `name`.
- **`IssueLabel`:** `IssueLabelCreateInput`.
- **`Template`:** `TemplateCreateInput`.
- **`WorkflowState`:** `WorkflowStateCreateInput`.
- **`EmailIntakeAddress`:** `EmailIntakeAddressCreateInput`.
- **`CustomView`:** `CustomViewCreateInput`, plus `preferences` for display options such as
  `issueGrouping`. Canola saves them as the workspace default.
- **`GitAutomationState`:** `GitAutomationStateCreateInput`, with `state` naming a status.
- **`AgentSkill`:** `AgentSkillCreateInput`, built from a skill file.

## Skills

Canola builds an `AgentSkill` from each skill file. It reads Canola's own skills and your custom
skills in `.agents/skills/`. Every built skill ends with the enabled rules, the protocol and the
tracker file.

- **`metadata.title`:** becomes the Linear skill's title.
- **`metadata.team`:** becomes the team the skill is shared with.

A team's Automations can use only the skills shared with that team. To share one of Canola's
skills, add a manifest with the team:

```yaml
kind: AgentSkill
name: reconcile
spec:
  team: ENG
```

A custom skill cannot share a name with one of Canola's skills.

## Manual settings

Linear's API cannot write three kinds of setting. Canola keeps them in git and tells a person what
to do.

- **`WorkspaceGuidance`:** the house style, in `text`.
- **`Automation`:** `team`, `name`, `trigger` and `instructions`.
- **`Setting`:** `where` and `value`, for any other setting the API cannot write.

`plan` lists each manual setting that is new or changed, with the steps to take in Linear. After
the steps, `canola complete <address>` records it. `plan` then stops listing it until the repo
changes it. For an Automation, `complete` first checks that it exists in Linear. `plan` lists it
again if someone deletes it.

## Repo layout

```
linear/*.yaml                   the settings
.agents/skills/<name>/SKILL.md  custom skills, optional
canola.yaml                     the rules, optional
canola.state.json               what Canola last saved, written by apply
.claude/skills/                 skills written by canola skills, git-ignored
package.json                    "canola": "github:zacchaeuschok/canola-linear#<commit>"
```

A setting someone changed in Linear shows as `~` in `plan`. `apply` restores the repo's version.
