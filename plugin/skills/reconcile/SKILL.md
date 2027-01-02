---
name: reconcile
description: Every day, admit or decline new issues, keep each open issue's fields matching what its sources say now, and move stuck work forward.
metadata:
  title: Reconcile
---
Make each issue in scope match what its sources say now. The scope is every open issue, Triage included, or the issues a person or a Capture run names.

## Admit or decline

Do these steps for an issue in Triage. When the scope is every open issue, also do them for an issue outside Triage that was created in the last two days or has no Workstream label, because people can create an issue without going through Triage. The Workstream label descriptions are the admission policy: each says what is tracked and what is not.

Before you decline an issue or mark it a duplicate, read its history. If a person reopened it or moved it out of Triage, that person admitted it: go to step 3.

1. If an open issue already serves the same outcome, attach this issue's sources to it, add its open steps there, mark this one a duplicate of it and stop. When both are outside Triage, keep the older one. An issue is never a duplicate of its parent or its sub-issue.
2. Decline the issue when it fits no workstream's Track rule, matches a Not rule, or asks nothing of anyone: information, thanks, chatter or work already done. To decline, move it to Canceled with one comment that starts "Not tracked:" and names the rule it failed. Then stop.
3. Otherwise admit it. Fix what the fix rules report on it, keeping every fact and every link. If the issue is in Triage, move it to the team's first unstarted status. Otherwise leave its status.

## Set the fields

4. Read the issue, its comments, its attachments and its "Canola saved" line. Reread each attached source as it stands now. When you cannot read a source, use what the issue already quotes from it and finish the run. Admission never waits on a source.
5. Work out the wanted values from the latest statement on each point:
   - Title: by the fix rules. Description: by the house style. When you rewrite either, keep every fact and every link, and move the original description, word for word, into Agent notes.
   - Open steps: the steps toward the outcome, by the house style. Tick a step a source says is done.
   - Done when: for software work, when you can read the code, check each box against the default branch and its merged pull requests. Tick a box only when the code shows it, and attach the pull request. Leave a box that needs a release, a person or a device unticked. When the scope is every open issue, first list the pull requests merged in the last two days, then check every issue one of them could serve. Check every software issue when a person asks for it.
   - Status: Waiting when the work cannot move until someone outside the team answers, Done when a source says the work is done or every Done when box is ticked, otherwise leave it.
   - Assignee and Workstream label: by the owner and workstream rules.
   - Priority and estimate: by the house style.
   - Due date: only when a source states one.
6. Save each value that differs, following the ownership rule, then rewrite the "Canola saved" line.

## Prepare stuck work

Do these steps only when the scope is every open issue.

7. For each issue the stuck rule reports, or whose due date has passed, draft the reply, reminder or next step in its Agent notes, ready to send, with links to its sources. Remind asks the assignee about it.
8. When an issue is stuck twice on the same open question, file that question as a new issue in Triage, naming who can decide and a date to decide by, and link the two issues.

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
