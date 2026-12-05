# Moos

## What it is

Moos is an app inside ChatGPT and Claude for finding a group gift that shows you really know the person.

1. The organizer asks their assistant to start a gift. Moos returns an invitation link for the group chat and a private link for the organizer.
2. Each friend opens the invitation. Their own assistant interviews them for about two minutes, using Moos's interview guide.
3. The friend approves a short summary, and only that summary is saved.
4. The organizer pastes the private link into their assistant and reads everything. The assistant then suggests a few specific gifts, checked on the web.

Moos has no AI of its own and no accounts: everyone uses their own assistant.

## Who and where

- **Friends** tap the invitation from a WhatsApp group, on a phone, often in an in-app browser and often in the evening. They decide in seconds whether to take part. They need to know who is asking, for whom, that it takes two minutes, and that they approve what is shared.
- **The organizer** comes back to the private page to see who has shared, to copy the private link into their assistant, and to share the invitation again.
- **Directory reviewers and curious visitors** land on the home page and must understand the mechanism at a glance.

Languages are English, French and Dutch, picked from the browser. The first market is Belgium.

## The web pages and their jobs

| Page | Mode | Job |
| --- | --- | --- |
| `/` | Persuade | Explain the mechanism and send people to add Moos (until it is listed: "Coming soon"). |
| `/j/[code]` | Persuade | Turn a tap from the group chat into a started conversation in the friend's assistant. |
| `/o/[key]` | Operate | Show who has shared (names, never notes), and give the private link and the invitation link. |
| `/privacy`, `/terms` | Read | Plain-language drafts, to be completed before publishing. |

## Promises the design must keep

- Friends approve what is shared. Only the organizer sees summaries. Other friends see covered themes, never names or notes.
- Everything is deleted automatically, 30 days after the occasion or 60 days after the start, whichever is later.
- No tracking, ads or accounts.
- Demonstration content is always labelled as an example. No invented claims, numbers or testimonials.

## Brand

Warm, a little playful, and confident: a premium consumer product, not a utility. The visual world is described in DESIGN.md.
