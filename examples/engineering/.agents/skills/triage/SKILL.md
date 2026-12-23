---
name: triage
description: Admit or decline each new issue against the Workstream policy, make admitted issues ready to act on, and turn issues into a project when a real one has emerged.
metadata:
  title: Triage
  team: ENG
---
Decide whether this workspace tracks this issue. If it does, make it ready for someone to act on, in the house style from the workspace guidance.

## Admit or decline

The Workstream label descriptions are the admission policy. Each says what is tracked and what is not.

1. If an open issue already describes the same work, mark this one a duplicate of the older issue and stop.
2. If a member created this issue outside Triage, admit it. A person chose to track it.
3. Otherwise decline the issue when any of these is true:
   - It fits no workstream's Track rule, or it matches a Not rule.
   - Nobody here has anything to do: it is information, thanks, chatter or already done.
   To decline, move it to Canceled with one comment that starts "Not tracked:" and gives the rule it failed. Then stop.
4. Otherwise admit it and continue.

## Make it actionable

5. If the title or description breaks the house style, rewrite them. Keep every fact and every link.
6. Set exactly one Workstream label, the priority, the estimate and the assignee. Add a due date only when the issue or its source states one.
7. Make the next step and who takes it clear in the first sentence. If someone outside the team is waiting on us, say who and since when, and set the priority to at least High.
8. If the work cannot move until someone outside the team answers, set the status to Waiting and say who it waits on. Otherwise leave the status alone.

## Let projects emerge from issues

Most issues belong to no project. A project is a commitment to someone outside the team, followed from start to finish.

9. If an open project serves the commitment this issue serves, add the issue to it and to its milestone.
10. Otherwise create a project only when all of these hold:
   - Three or more issues, open or completed in the last 30 days and including this one, serve the same outside stakeholder or outcome.
   - Someone outside the team will judge a finish line: a go-live, a submission, a signed agreement, a closed round.
   - The work left spans more than two weeks, or more than one person or workstream.
   When only some hold, mark the issues as related and leave them.
11. Convert this issue itself into a project when it is estimated XL or has three or more sub-issues, and it meets the same tests.
12. Shape a new project like this:
   - Name: at most two words, the stakeholder and one noun, such as "Acme pilot".
   - Summary: one sentence on what will be true when it is done.
   - Description: at most eight sentences. Say why it matters, what done looks like, what is out of scope, and the two likeliest ways it could fail.
   - Lead: the member who owns the relationship.
   - Milestones: one per stage someone outside can see, such as a demo or a go-live.
   - Target date: only when a source states one.

Add no comments except the decline reason.
