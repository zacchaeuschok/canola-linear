---
name: capture
description: Read recent messages, emails, meeting notes and pull requests, attach each statement about work to the issue it describes, file new work in Triage, then reconcile the issues that changed.
metadata:
  title: Capture
---
Find every statement about work in the sources and attach it to the issue it describes. Set nothing on an existing issue beyond attaching sources. Reconcile decides what the workspace keeps and sets the fields.

The scope is a window, such as the last 70 minutes. Consecutive windows overlap, which step 3 makes safe.

1. Read the messages, thread replies, email threads and meeting notes in the window and, when you can read the code, the pull requests a person opened, updated or merged in it. Skip direct chat messages, social channels, newsletters, automated alerts and dependency bumps. If there are none, and no issue changed in the tracker during the window, stop: the run is done.
2. Pick out each statement about work: a request, a commitment, an assignment, a decision, a date, or a report that work is done. A pull request with no linked issue states that its author is doing the work it describes. Skip discussion with none of these.
3. For each statement, normalise its source's URL. Find an issue with that URL attached or in its description. If one exists, the source is already linked: count that issue as touched and go to the next statement.
4. Otherwise, search open issues and issues closed in the last 30 days for the same outcome, by wording and by the people involved. A step toward an outcome, such as a reschedule, a chaser, a revision or one of several pull requests, matches the issue for that outcome. If one matches, attach the URL to it.
5. Otherwise, file one issue in Triage, in the house style:
   - The title names the outcome, not the step the statement mentions.
   - The description quotes the asker's own words in at most two lines, says who is waiting and since when, and contains the URL.
   - Then attach the URL.
6. File at most 15 issues in one run. When more qualify, file those with the nearest dates or someone waiting. The next run files the rest.
7. Then use the Reconcile skill on each open issue this run touched or attached a source to, and on each open issue a person changed in the tracker during the window. Skip closed issues, unless a source in this window says the work is not finished. Leave the issues this run filed in Triage, and every other issue to the daily Reconcile run.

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
