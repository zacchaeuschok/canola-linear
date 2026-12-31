## Protocol

Several writers save to this Linear workspace: Canola's skills on Linear and on laptops, people, Git automations and integrations. Follow these rules on every save, so the writers never undo each other's work.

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
7. Titles. An issue's title names its outcome: a verb, an object and, when one is involved, "with" the party. At most 60 characters, with no "and", no full stop and no prefixes like [BUG]. The verb says who closes the loop, and is one of these six:
   - Decide: we declare a choice.
   - Ship: we deliver something new, and the receiver can use it.
   - Fix: we deliver a repair, and what broke works again.
   - Secure: an outside party promises, such as to terms, a collaboration or funding.
   - Submit: an outside gatekeeper holds what we sent.
   - Meet: the conversation itself is the commitment. When its purpose is known, use Decide or Secure instead.
