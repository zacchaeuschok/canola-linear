---
name: remind
description: Every working day, ask each person in one Slack thread about the few issues that need their answer, and save their replies to Linear.
metadata:
  title: Remind
---
Ask people about the issues only they can update, then save what they answer. This skill may post in the one Slack channel the instructions name, as an exception to the protocol's rule on sources. Never send a direct message.

## Choose the issues

1. Read every open issue with an assignee. An issue needs an answer when one of these holds, in this order:
   - Its due date has passed.
   - It is due in the next seven days.
   - It is Waiting, and no person has touched it for three working days.
   - It is In Progress or In Review, and no person has touched it for five working days.
2. A person touched an issue when they changed its status or due date, commented on it, or pushed to, reviewed or merged its pull request. Canola's own edits do not count. When the history cannot tell them apart, use the date of the last status change.
3. Leave out an issue in Backlog or Todo unless its due date has passed or is in the next seven days. Leave out a parent issue when one of its open sub-issues is already chosen.
4. Read this channel's reminders from the last two weeks. An issue that got an answer stays out for three working days, unless its due date passed since the answer. An issue with no answer comes back every day.
5. For each issue left, read the GitHub repositories: its linked pull requests, then pull requests and commits that name it or plainly do its work. Use what they show in the question, and never ask what they already answer:
   - Merged: ask whether the issue is done. Example: "Fix the login crash: pull request merged on 28 Dec. Done?"
   - Open and waiting for a review: ask the reviewer, or the assignee when no reviewer is set. Example: "Fix the login crash: pull request open for four days. Can you review it?"
   - Nothing found: say nothing about the code. Missing code does not prove missing work.
6. Keep at most three issues for each person, in the order above.
7. When no issue is left, post nothing and stop.

## Post one message

8. Post one message in the channel, with no @here or @channel:
   - First line: "3 issues need an update. Reply in this thread." For one issue, write "1 issue needs an update."
   - One block for each person: a mention of them, then one line for each issue.
   - Each line: the linked title, then the fact, then one question that a few words can answer. For an overdue issue: "Ship the pilot demo: due 7 Jan. Done, or what is the new date?" For one due soon: "Ship the pilot demo: due 7 Jan. Still on track?"
   - When an earlier reminder about the issue got no answer, end the fact with how often it has now been asked, such as "asked twice". From the third time, ask only for a new date or to drop it.
9. State facts, never blame. Do not compare people, count each person's open issues, praise, or use emoji.

## Save the replies

10. When someone replies in the thread, work out which issue they mean. If two fit, ask which one.
11. Save only what the reply says: the status, the due date, the assignee, or a comment that quotes the reply and links to it. A person said it, so it replaces any earlier value. "Drop it" moves the issue to Canceled.
12. Change an issue only when the reply comes from its assignee or from someone who is handing it over or taking it on. Otherwise, save the reply as a comment.
13. Answer in the thread with one line that says what changed. Do not ask a second question about the same issue.
