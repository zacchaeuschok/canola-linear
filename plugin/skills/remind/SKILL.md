---
name: remind
description: Every working day, ask each person in one Slack thread about the few issues that need their answer, and save their replies to the tracker.
metadata:
  title: Remind
---
Ask people about the issues only they can update, then save what they answer. This skill may post in the one Slack channel the instructions name, as an exception to the protocol's rule on sources. Never send a direct message.

## Choose the issues

1. Read every open issue with an assignee. Choose the issues the overdue and stuck rules report, overdue first.
2. Leave out a parent issue when one of its open sub-issues is already chosen.
3. Read this channel's reminders from the last two weeks. An issue that got an answer stays out for three working days, unless its due date passed since the answer. An issue with no answer comes back every day.
4. For each issue left, read the GitHub repositories: its linked pull requests, then pull requests and commits that name it or plainly do its work. Use what they show in the question, and never ask what they already answer:
   - Merged: ask whether the issue is done. Example: "Fix the login crash: pull request merged on 28 Dec. Done?"
   - Open and waiting for a review: ask the reviewer, or the assignee when no reviewer is set. Example: "Fix the login crash: pull request open for four days. Can you review it?"
   - Nothing found: say nothing about the code. Missing code does not prove missing work.
5. Keep at most three issues for each person, in the order above.
6. When no issue is left, post nothing and stop.

## Post one message

7. Post one message in the channel, with no @here or @channel:
   - First line: "3 issues need an update. Reply in this thread." For one issue, write "1 issue needs an update."
   - One block for each person: a mention of them, then one line for each issue.
   - Each line: the linked title, then the fact, then one question that a few words can answer. For an overdue issue: "Ship the pilot demo: due 7 Jan. Done, or what is the new date?" For one due soon: "Ship the pilot demo: due 7 Jan. Still on track?"
   - When an earlier reminder about the issue got no answer, end the fact with how often it has now been asked, such as "asked twice". From the third time, ask only for a new date or to drop it.
8. State facts, never blame. Do not compare people, count each person's open issues, praise, or use emoji.

## Save the replies

9. When someone replies in the thread, work out which issue they mean. If two fit, ask which one.
10. Save only what the reply says: the status, the due date, the assignee, or a comment that quotes the reply and links to it. A person said it, so it replaces any earlier value. "Drop it" moves the issue to Canceled.
11. Change an issue only when the reply comes from its assignee or from someone who is handing it over or taking it on. Otherwise, save the reply as a comment.
12. Answer in the thread with one line that says what changed. Do not ask a second question about the same issue.

## Rules

Each rule says what a well-kept issue or project looks like. A fix rule is one Canola's skills fix by saving, following the protocol. A suggest rule is one Canola asks a person about: Remind, Brief and Report ask, and no skill saves a fix for it.

### drift (suggest)

An open project is reported when none of its issues was started or finished in the last 2 weeks.
Suggest to the lead: what is blocking it, or should it pause.

### emerging-work (suggest)

Work is reported as emerging when any of these hold:
- 3 or more issues in no project, filed over 2 or more weeks, serve the same outside party or name the same technology.
- Pull requests merged in the last week name no issue and share one purpose.
- Two open projects serve the same outcome.
- A Decide issue completed since the last run changes the direction of open issues or projects. Name those that no longer fit.
Suggest to the person who owns most of that work one question, such as "Make this a project, or leave it?". Never create anything.

### missed-target (suggest)

An open project is reported when its target date has passed. Never extend the date quietly: leave it until the lead answers.
Suggest to the lead: cut scope, set a new date, or cancel the project.

### one-outcome (fix)

One issue is one outcome that one person commits to. A title with "and" usually joins two.
Fix: keep the first outcome in this issue and file each other outcome in Triage, linked to it. Steps toward the outcome stay in the issue.

### overdue (suggest)

An open issue is reported when its due date has passed or falls in the next 7 days, whatever its status.
Suggest to the assignee: "Done, or what is the new date?" when it has passed, and "Still on track?" when it is near.

### owner (fix)

An issue outside Triage has an assignee: the member who took the work or was asked to do it. Being in the meeting or the thread where it came up is not ownership.
Fix: assign that member, otherwise the owner the house style names for the issue's workstream.

### probe-deadline (suggest)

A probe is a project that explores a technology, a market or a partnership before anyone commits. Its description names the signal to watch for and a date to decide by. A probe is reported on that date, or when its description names no date.
Suggest to the lead: continue, turn it into a commitment, or cancel it.

### project-update (fix)

An open project is reported when its latest update is more than 6 days old.
Fix: post the project's update.

### stuck (suggest)

An open issue is stuck when it is Waiting with no change for 3 working days, started with no change for 5 working days, or unanswered 2 working days after someone outside the team asked. Only a person's change counts: changing its status or due date, commenting, or pushing to, reviewing or merging its pull request. Canola's own saves do not count.
Suggest to the assignee one question with clear choices, such as: send the drafted reply, set a new date, or drop it.

### title-length (fix)

An issue's title has at most 60 characters, no full stop and no prefix such as [BUG].
Fix: rewrite the title, keeping every fact.

### title-verb (fix)

An issue's title names its outcome: a verb, an object and, when one is involved, "with" the party. The verb is one of these:
- Decide: we declare a choice.
- Ship: we deliver something new, and the receiver can use it.
- Fix: we deliver a repair, and what broke works again.
- Secure: an outside party promises, such as to terms, a collaboration or funding.
- Submit: an outside gatekeeper holds what we sent.
- Meet: the conversation itself is the commitment. When its purpose is known, use Decide or Secure instead.
Fix: rewrite the title, keeping every fact.

### work-in-progress (suggest)

A person is reported when more than 2 of their issues are started, not counting issues in Waiting. Finishing started work comes before starting new work.
Suggest to that person: name their started issues and ask which to pause.

### workstream (fix)

An issue outside Triage has exactly one label from its team's Workstream group, when the team has that group.
Fix: choose the one Workstream label whose description fits the work best.

## Protocol

Several writers save to this workspace: Canola's skills, wherever they run, people, Git automations and integrations. Follow these rules on every save, so the writers never undo each other's work. The Rules section says what a well-kept issue or project looks like; these rules say how to save it.

1. Identity. The issue is the key for all work. Link a source to an issue by attaching the source's URL. Normalise a URL before you look it up or attach it:
   - A chat link points at the first message of its thread, without query parameters.
   - An email link points at its thread, not at one message.
   - A meeting link points at the meeting's notes.
2. Ownership. Each issue and project records the values Canola saved, in one line at the end of its Agent notes section: `Canola saved: status In Progress; assignee Sam Lee; priority High; estimate S; due 2027-01-08`.
   - Change a field only when it is empty or still holds the value on that line.
   - When the field holds another value, a person, a Git automation or an integration changed it after Canola. Leave it.
   - After saving, rewrite the line with the values Canola now owns. Leave out fields Canola did not set.
3. Admission. Create new work in Triage. Among Canola's skills, only Reconcile admits an issue, declines it or marks it a duplicate. Declining an issue or marking it a duplicate may change a status a person set, despite rule 2.
4. Runs. Read the current state of everything in your scope when you start, and ignore what triggered the run. Compare before every save, and save only what differs. A run that finds nothing new saves nothing.
5. Partial writes. When a change takes several saves, make the first save the one that lets the next run find the change. When you create an issue for a source, put the source's URL in the description before attaching it.
6. Sources are read-only. Never post in chat, send email or change meeting notes.

## Tracker: Linear

The skills, rules and protocol name the tracker's features in general words. In Linear, each one is this:

- Workspace: the Linear workspace. Team: a Linear team.
- Issue, project and project update: Linear's issues, projects and project updates.
- Triage: the team's Triage inbox. A team's first unstarted status is its first status of type unstarted.
- Waiting: the team's status named Waiting, of type started.
- Attach a source: add the source's URL to the issue as a link attachment.
- Agent notes: a collapsed section at the end of the description that starts with "+++ Agent notes" and ends with "+++".
- Decline: move the issue to Canceled. Mark a duplicate: use Linear's duplicate relation, which closes the issue as a duplicate.
- Workstream labels: the team's label group named Workstream. Each label's description holds its Track and Not rules.
- House style: Linear's workspace guidance.
- A person's change: an entry in the issue's history made by a member, not by Canola, a Git automation or an integration.
