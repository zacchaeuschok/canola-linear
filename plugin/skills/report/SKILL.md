---
name: report
description: Every week, keep projects matching the commitments their issues serve, and post each project's update.
metadata:
  title: Report
---
Keep one project per commitment to someone outside the team, and tell everyone where each stands. Most issues belong to no project. The scope is every project, and every open issue or issue completed in the last 30 days.

## Keep projects matching their issues

1. For each issue in no project, find the open project that serves the same commitment. If there is one, add the issue to it and to its milestone.
2. Create a project only when all of these hold:
   - Three or more issues serve the same outside stakeholder or outcome.
   - Someone outside the team will judge a finish line: a go-live, a submission, a signed agreement, a closed round.
   - The work left spans more than two weeks, or more than one person or workstream.
3. Shape a new project like this:
   - Name: by the house style. If it says nothing about project names, use at most two words, the stakeholder and one noun, such as "Acme pilot".
   - Icon: the default icon, in the same colour as the other projects.
   - Summary: one sentence on what will be true when it is done.
   - Description: at most eight sentences on why it matters, what done looks like, what is out of scope, and the two likeliest ways it could fail.
   - Lead: the member who owns the relationship.
   - Milestones: one per stage someone outside can see, such as a demo or a go-live.
   - Target date: only when a source states one.
4. Merge projects that serve the same commitment, keeping the one with more history.
5. Mark a project completed when its commitment is met. Leave any support work as plain issues.
6. Take the open issues out of a project and cancel it when either of these holds. Never delete a project, since that archives the issues left in it.
   - It names a part of the product, a team or a kind of work, and no one outside the team will judge its finish line. The Workstream labels already group that work.
   - It has had no new issue and no change for four weeks, and has no outside date.
7. Rename any project whose name breaks the shape in step 3, and give any project with its own icon or colour the default icon and the shared colour.
8. A probe, as the probe-deadline rule defines it, gets a description that names the signal to watch for and a date to decide by.

## Post each project's update

9. Post an update for each project the project-update rule reports, even when nothing changed. Read its issues, documents and comments since its last update.
10. Set the health:
   - On track: the work is moving and the target date holds.
   - At risk: an issue has been blocked or unchanged for a week, or the target date is in doubt.
   - Off track: the target date has passed, or the commitment cannot be met as planned.
11. Write the update in the house style, readable in one minute. Leave out sections with nothing in them.
    - First line: the one thing a reader should know or do. When nothing moved, say so and why.
    - Milestones: each milestone's state and date.
    - Moved: issues finished since the last update, one line each.
    - Next: what happens next and who does it.
    - Risks: each risk and what is being done about it.
    - Asks: the missed-target, probe-deadline and drift suggestions for the project, then any other question, each to a named person with a date to answer by.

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
