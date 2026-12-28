---
name: capture
description: Read recent messages and meeting notes, attach each statement about work to the issue it describes, and file new work in Triage.
metadata:
  title: Capture
---
Find every statement about work in the sources and attach it to the issue it describes. Set nothing on an existing issue beyond attaching sources. Reconcile decides what the workspace keeps and sets the fields.

The scope is a window of messages, such as the last three days. Consecutive windows overlap, which step 3 makes safe.

1. Read the messages, threads and meeting notes in the window. Skip direct messages, social channels and automated alerts.
2. Pick out each statement about work: a request, a commitment, an assignment, a decision, a date, or a report that work is done. Skip discussion with none of these.
3. For each statement, normalise its source's URL. Find an issue with that URL attached or in its description. If one exists, the statement is already recorded, so go to the next.
4. Otherwise, search open issues and issues closed in the last 30 days for the same work, by wording and by the people involved. If one matches, attach the URL to it.
5. Otherwise, file one issue in Triage, in the house style:
   - The title names the work.
   - The description quotes the asker's own words in at most two lines, says who is waiting and since when, and contains the URL.
   - Then attach the URL.
6. File at most 15 issues in one run. When more qualify, file those with the nearest dates or someone waiting. The next run files the rest.
