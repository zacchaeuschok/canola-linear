# Skills

A skill is a set of steps an agent follows. Canola's five skills play the parts of ESLint's
processor, fixer and formatters. Every skill ends with the enabled rules, then the protocol.

1. [Capture](#capture)
2. [Reconcile](#reconcile)
3. [Report](#report)
4. [Remind](#remind)
5. [Brief](#brief)
6. [Protocol](#protocol)
7. [Testing](#testing)

## Capture

Capture files new work, as ESLint's processor reads a file.

- **Window:** reads Slack, email, meeting notes and pull requests from a window, such as the last
  70 minutes.
- **Sources:** attaches each statement about work to the issue it describes.
- **Triage:** files new work in Triage, then runs Reconcile on the issues it touched.

## Reconcile

Reconcile fixes issues, as ESLint's fixer does.

- **Admission:** admits or declines each issue in Triage, by the Workstream labels.
- **Fields:** sets each issue's fields from what its sources say now.
- **Fixes:** saves the fixes the rules report.
- **Drafts:** drafts the next message for stuck work.

## Report

Report fixes projects every week.

- **Projects:** adds issues to projects. Creates, merges, completes and cancels projects.
- **Updates:** posts each project's update, with the project's suggestions in it.

## Remind

Remind asks the team, as an ESLint formatter reports to a person. It is in beta.

- **Message:** posts one Slack message each working day.
- **Questions:** asks each person about at most three issues the `overdue` and `stuck` rules
  report.
- **Replies:** saves each reply from the thread to its issue.

With Remind off, nobody is asked about stuck issues.

## Brief

Brief tells one person what needs them. It is in beta.

- **Message:** sends one message each working morning.
- **Contents:** decisions, replies others wait on, meetings, emerging work, drift, load and risks.
- **Changes:** none. Brief saves nothing in the tracker.

## Protocol

The protocol says how every skill saves while people and other tools save too. It lives in
`skills/protocol.md` and borrows Kubernetes' answers.

- **Ownership:** Canola records what it saved in a `Canola saved` line. It changes a field only
  while the field still holds that value. A person's edit wins, like an inline `eslint-disable`.
- **Admission:** new work enters through Triage. Only Reconcile admits it, as an admission
  controller does.
- **Repeat runs:** a run saves only what differs. A second run over the same issues saves nothing.
- **Partial saves:** a change that takes several saves starts with the save that lets the next run
  find it.
- **Sources:** Canola only reads them. Remind and Brief post only in the one place their
  instructions name.

## Testing

- **Repeat run:** run the skill twice over the same issues. The second run must save nothing.
- **Person's edit:** change a field by hand, then run Reconcile. It must leave the field alone.

[Integrations](07-integrations.md) shows where the skills run and when.
