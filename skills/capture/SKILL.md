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
