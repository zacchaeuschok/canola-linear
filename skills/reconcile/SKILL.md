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
3. Otherwise admit it. Rewrite the title and description if they break the house style, keeping every fact and every link. Set exactly one Workstream label. If the issue is in Triage, move it to the team's first unstarted status. Otherwise leave its status.

## Set the fields

4. Read the issue, its comments, its attachments and its "Canola saved" line. Reread each attached source as it stands now. When you cannot read a source, use what the issue already quotes from it and finish the run. Admission never waits on a source.
5. Work out the wanted values from the latest statement on each point:
   - Title and description: by the house style. When either breaks it, rewrite it, keeping every fact and every link. Move the original description, word for word, into Agent notes.
   - Open steps: the steps toward the outcome, by the house style. Tick a step a source says is done.
   - Done when: for software work, when you can read the code, check each box against the default branch and its merged pull requests. Tick a box only when the code shows it, and attach the pull request. Leave a box that needs a release, a person or a device unticked. When the scope is every open issue, first list the pull requests merged in the last two days, then check every issue one of them could serve. Check every software issue when a person asks for it.
   - Status: Waiting when the work cannot move until someone outside the team answers, Done when a source says the work is done or every Done when box is ticked, otherwise leave it.
   - Assignee: the member who took the work or was asked to do it, otherwise the owner the house style names for the issue's workstream. Being in the meeting or the thread where it came up is not ownership.
   - Priority and estimate: by the house style.
   - Due date: only when a source states one.
6. Save each value that differs, following the ownership rule, then rewrite the "Canola saved" line.

## Move stuck work

Do these steps only when the scope is every open issue.

7. An issue is stuck when it is past its due date, Waiting with no change for three working days, unanswered two working days after someone outside the team asked, or started with no change for a week.
8. For a stuck issue, draft the reply, reminder or next step in its Agent notes, ready to send, with links to its sources. Then comment once, mention the assignee, and ask one question with clear choices, such as: send the draft, set a new date, or drop it. Do not comment on the same issue again within five working days.
9. When an issue stalls twice on the same open question, file that question as a new issue in Triage, naming who can decide and a date to decide by, and link the two issues.
