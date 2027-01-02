# Skills

Each skill is a `SKILL.md` file that an agent follows. Together they play the parts of ESLint's
processor, fixer and formatters. 🧪 marks a beta.

## Five skills keep the workspace right

- 📥 **Capture** files new work. ESLint's processor.
  - Reads a window of Slack, email, meeting notes and pull requests, such as the last 70 minutes.
  - Attaches each statement about work to the issue it describes.
  - Files new work in Triage, then runs Reconcile on the issues it touched.
- 🔧 **Reconcile** fixes issues. ESLint's fixer.
  - Admits or declines each issue in Triage, by the Workstream labels.
  - Sets each issue's fields from what its sources say now.
  - Saves the fixes the 🔧 rules report, and drafts the next message for stuck work.
- 📊 **Report** fixes projects.
  - Adds issues to projects, and creates, merges, completes or cancels projects.
  - Posts each project's update, with the 💡 project questions in it.
- 🔔 **Remind** 🧪 asks the team. A formatter.
  - Posts one Slack message each working day.
  - Asks each person about at most three issues the `overdue` and `stuck` rules report.
  - Saves their replies from the thread. With Remind off, nobody is asked about stuck issues.
- ☀️ **Brief** 🧪 tells one person what needs them. A formatter.
  - Sends one message each working morning: decisions, replies others wait on, meetings, emerging
    work, drift, load and risks.
  - Changes nothing in Linear.

## The protocol says how every skill saves

Rules say what the workspace should look like. The protocol, in `skills/protocol.md`, says how to
save it while people and other tools save too. It borrows Kubernetes' answers:

- **Each field has one owner.** Canola records what it saved in a `Canola saved` line. It changes a
  field only while the field still holds that value. A person's edit wins, like an inline
  `eslint-disable`.
- **New work enters through Triage.** Only Reconcile admits it, as an admission controller does.
- **A run saves only what differs.** A second run over the same issues saves nothing.
- **A change that takes several saves** starts with the save that lets the next run find it.
- **Sources are read-only.** Only Remind and Brief post, each in the one place its instructions
  name.

Every skill ends with the enabled rules, then the protocol.

## Test a change to a skill

- **Run it twice** over the same issues. The second run must save nothing.
- **Change a field by hand,** then run Reconcile. It must leave the field alone.

[Integrations](07-integrations.md) shows where the skills run and when.
