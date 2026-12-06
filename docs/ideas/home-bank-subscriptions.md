# Idea: Home Bank subscriptions

Status: implemented (v1) on 2026-12-04 and merged into `dev`; not released
yet. Part of [Home Bank](home-bank.md).

## What it is

Some expenses come back on a schedule: internet, phone, a VPS, streaming
services, a yearly domain. Today I'd have to enter each one by hand every
month. A **subscription** lets me set it up once. Home Bank then records the
expense on each due date and shows how much all my subscriptions cost me per
month.

Like the rest of Home Bank, it stays behind the `home-bank` feature flag.

## Goals

- Set up a repeating bill once and never type it again.
- See what is due soon, before the money leaves.
- See one number: "my subscriptions cost me X per month".
- Never record the same bill twice, even after a restart, downtime or an edit.

## Not in scope (for now)

- Reading bills from a real bank or email.
- Repeating income (salary).
- Transfers between my own accounts.
- Filling in charges from before the subscription was created.

## Main ideas

| Term | Meaning |
| --- | --- |
| Subscription | A repeating expense: name, amount, account, optional category and a schedule. |
| Schedule | "Every N units", where a unit is a day, week, month or year. |
| Next charge on | The date of the next charge. When creating, it is the first charge and also fixes the day of the month (or year) the bill falls on. |
| Occurrence | One due date of a subscription, e.g. "VPS, 3 Jan 2027". |
| Active | Not cancelled. Only active subscriptions are charged and counted in the monthly cost. |

## How the schedule works

### One rule: every N units

The form starts on "every 1 month"; the other units are one click away.

| Example | Schedule |
| --- | --- |
| Internet, phone, VPS, rent | every 1 month |
| Quarterly bill | every 3 months |
| Domain, insurance | every 1 year |
| Prepaid phone on a 4-week plan | every 28 days or every 4 weeks |

Monthly is the default because most bills are charged on a calendar day. A
fixed 30 days drifts about 5 days a year.

N is a whole number of at least 1, with a sensible maximum per unit (for
example 3650 days, 520 weeks, 120 months, 10 years).

### Rules for the dates

1. **Count from the anchor, never from the last charge.** Occurrence k is the
   anchor date plus k × N units. The anchor is the "Next charge on" date given
   when the schedule was last set.
2. **Short months:** if the result has no such day, use the last day of that
   month. From 31 Jan every month: 31 Jan, 28 Feb, 31 Mar. From 31 Jan every
   2 months: 31 Mar, 31 May, 31 Jul, 30 Sep, 30 Nov.
3. **29 February:** a yearly bill on 29 Feb is charged on 28 Feb in other
   years and on 29 Feb again in leap years.
4. **Timezone:** "today" and every due date follow the API server's timezone
   (production pins it), the same rule the time tracker uses. Only the API
   calculates due dates; the web shows what the API returns.
5. **No past charges:** "Next charge on" can't be before today. Nothing before
   it is ever recorded. A free trial is simply a later "Next charge on".

## What happens on the due date

### Recording

On its due date an active subscription **records the expense automatically**.
Each recorded transaction:

- carries the subscription's current amount, account and category, with the
  subscription's name as the note;
- has `source = 'subscription'` (next to `web` and `telegram`);
- is linked to its subscription and remembers its due date;
- is dated on the due date, not the day the bank actually charged it (edit it
  if that matters);
- can be edited or deleted like any other transaction, e.g. when that month's
  price was different.

Only the server creates these transactions. A client can never set
`source = 'subscription'`, the subscription link or the due date itself.

### Never twice: the next-charge date

Each subscription stores its **next charge date**. Recording a due date and
moving that date forward happen together, in one database transaction, with
the subscription locked. So:

- Running the check twice, overlapping runs or a restart never record a date
  twice.
- **Deleting a recorded bill never brings it back:** the next charge date has
  already moved past it.
- As a second guard, a subscription can have only one transaction per due
  date.
- Undoing the delete of a recorded bill brings it back as a normal manual
  entry, without the subscription link or the repeat icon. That is fine for
  v1.

### When the check runs

- **Hourly**, through the API's existing scheduled-job system, and safe to run
  any number of times. It records every due date from the next charge date up
  to today, each on its own due date. That is also how it catches up after
  downtime.
- **Right after a subscription is created or edited**, so a bill due today is
  recorded immediately.
- **Feature flag:** the check skips users whose `home-bank` flag is off and
  leaves their next charge date where it was. When the flag comes back on,
  the missed bills are recorded then, because they were really paid.

### Telegram

If the Home Bank bot is connected, it sends **one summary message per check
that recorded something** for that user, listing every recorded bill (e.g.
"➖ VPS · 5.00 EUR · Main card"). A catch-up after downtime is one message,
not a burst. It reuses the bot's existing message formatting and the existing
"user blocked the bot → disconnect" handling. A failed message never stops
the recording.

## Editing and cancelling

**Before any change**, the server first records everything due up to today
under the old settings. Then the change applies to dates **after today**.

| Action | Effect |
| --- | --- |
| Change amount, name, account or category | Applies from the next charge. Past transactions stay as they were. |
| Change the schedule or "Next charge on" | The new date (today or later) becomes the new anchor. No back-fill, no double charge in the same period. |
| Cancel | Asks first ("Keep it" or "Cancel subscription"). No more charges. The subscription moves to a collapsed "Cancelled" list, so I can see what I stopped paying for. It can be restarted by setting a new "Next charge on". |
| Delete | The subscription goes away. Its past transactions stay in the books, without the link. |

**Account, category and currency:**

- The amount is in the account's currency, shown next to the field. Moving a
  subscription to an account in another currency asks for the amount again.
- An account used by any subscription (cancelled ones included) can't be
  deleted. It gets its own clear error, not the "account has transactions"
  one.
- The category is optional and must be an expense category. If the category
  is deleted, the subscription keeps working without one.
- The subscription name has the same 200-character limit as a note.

## Where it lives on the page

**Each layout shows subscriptions in its own way**, with one card or row per
subscription, sorted by next charge date. Every version shows the name,
amount, schedule, next charge date and account, highlights anything due
within 7 days, has add / edit / restart / cancel / delete, keeps cancelled
ones behind a "Cancelled (n)" toggle, and shows "≈ X / month":

| Layout   | How subscriptions look |
| -------- | ---------------------- |
| Classic  | A "Subscriptions" section of cards under the accounts, with a "due in N days" badge. |
| Ledger   | A "Subscriptions" panel of bill rows with a date stub, like a statement. |
| Insights | "Subscriptions per month": a share bar and what each costs per month and its share. |
| Wallet   | "Upcoming bills": a strip of swipeable passes with a countdown. |
| Calendar | Bills marked on the days they fall due, and a "Bills ahead" timeline. |

The add/edit form, the cancel and delete confirmations and the item menu are shared
(`ui/subscription-dialogs.tsx`, `ui/subscription-menu.tsx`,
`model/use-subscriptions.ts`); each layout only decides how they look.
Subscriptions load on their own, so they never slow down the first paint of
the page; a load failure shows a retry inside the section only.

*Changed during implementation:* the first version was a "Subscriptions"
button in the page header with a dialog. The maintainer asked for a card per
subscription inside each layout instead, each layout with its own design.
To let the web show "in 3 days", the calendar marks and per-month costs
without calculating dates itself, each subscription in the API response
also carries `daysUntilDue` (null when cancelled), `upcomingDueOn` (the
next charges up to a year ahead, at most 60; empty when cancelled) and
`monthlyCostMinor` (its own monthly cost, rounded; totals still round once).

Month totals and balances need no change: recorded bills are ordinary
transactions and appear after the normal refresh.

### Monthly cost

"≈ X / month" is one total per currency (Home Bank never
converts currencies), shown as "≈":

- monthly cost = amount × charges per year ÷ 12
- charges per year: 365.25 ÷ N for days, 365.25 ÷ (7 × N) for weeks, 12 ÷ N
  for months, 1 ÷ N for years
- add up per currency, then round once to cents; only active subscriptions
  count; it is shown, never stored.

## Privacy and observability

The same rules as Home Bank apply. `docs/observability.md` changes together
with the code.

- Logs carry ids and the type of event, never amounts, names or notes:
  `bank subscription created` / `updated` / `cancelled` / `deleted` with
  `userId`, `subscriptionId`, `accountId`.
- Recorded bills go through the normal transaction creation, so they already
  log `bank transaction created` and count in `bank_transactions_total` with
  `source="subscription"`. No new counter.
- The check is a named scheduled job, so it already gets the job run log
  lines, job metrics, the jobs dashboard and the "job failed" alert. Its
  finished line carries counts (recorded, skipped). The only new alert is a
  "job stopped running" rule copied from the Permesso one.

## Later (v2+)

1. **Variable amounts** (electricity, gas): the due date creates a "to
   confirm, about 60 €" entry, confirmed or corrected with one tap on the web
   or with the Telegram ✅/❌ buttons.
2. Pause (stop for a while and resume without filling in the paused dates).
3. A repeat icon on recorded bills in every layout.
4. "Still due this month" next to the month's in/out/net.
5. Price history; a reminder a few days before a large bill.
6. Repeating income (salary); a yearly view; a `/subs` bot command.
