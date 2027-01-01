# Skills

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
