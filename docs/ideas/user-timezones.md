# Idea: a timezone per user

Status: built 2026-12-06 (branch `feat/user-timezones`), except mobile (see
"Built differently"). Written 2026-11-30 from the Home Bank bot review;
reviewed against the code 2026-12-04.

## The problem

The API decides what "today" is with its own clock. Production pins
`TZ=Europe/Rome` on the API container (`docker-compose.prod.yml`), which works
only while every user lives in one timezone. Meanwhile the web picks dates by
the browser's timezone, so around midnight the same action can land on
different days depending on whether it came from the web or from Telegram.

## Where "today" is decided

API (server clock today):

| Feature | What depends on the day | Code |
| --- | --- | --- |
| Time tracker | Today's total, timer snapshot, 30-day summary and streak | `time-tracker/timer-snapshot.ts` (`serverDay`), `service.ts`, `helpers/build-day-range/`, `helpers/group-completed-work-by-day/` |
| Workout | Today's sets, monthly progress buckets | `workout/service.ts`, `workout/lib/progress.ts` |
| Home Bank bot | Date of a `/in` / `/out` entry | `home-bank/telegram/commands.ts` (`occurredOn`) |
| Home Bank subscriptions | Hourly charge job, upcoming / due-soon lists | `home-bank/lib/subscription-schedule.ts` (`todayOn`), `home-bank/jobs.ts`, `subscription-service.ts` |
| Permesso | Check hours | already per subscription: `permesso_subscriptions.timezone` |

Clients (browser/device clock today): Home Bank `lib/month.ts` (`todayIso`,
`currentMonth`), wallet `day-and-note`, insights `day-choice`,
`shared/ui/date-picker`, workout header / progress chart / progress cursor,
dashboard home date, and the `client-features` workout store (shared with
mobile).

Already timezone-aware, no change needed beyond the snapshot: the timer
snapshot carries `timeZone` and `nextDayAt`; the SSE stream schedules its
midnight refresh from `nextDayAt`, and `session-sync`'s `TimerDisplay` (web,
desktop) and the GNOME extension project the day from `snapshot.timeZone`.

## Facts that shape the design

- Time-tracker sessions are not split when stored; they are clipped to days on
  read. Changing a user's timezone therefore re-buckets their past daily
  totals and streak immediately. Accepted: no data migration.
- A pinned "home" timezone only works if clients use the account timezone
  too. Otherwise the web says Tuesday while the API says Monday.
- Login/register alone is too rare to keep it current: refresh tokens last
  7 days, and desktop, GNOME and Telegram never log in through a browser.
- `Intl.supportedValuesOf('timeZone')` lists only canonical names and differs
  between Bun's ICU and browsers, which often report aliases
  (`Europe/Kiev`, `Asia/Calcutta`).
- Day arithmetic must survive DST (23 h and 25 h days; Rome switches
  2026-03-29 and 2026-10-25).

## Decisions

- **Storage:** columns on `users`: `time_zone text not null default
  'Europe/Rome'` and `time_zone_mode` (`'auto' | 'manual'`, default `'auto'`).
  Not the `user_settings` JSON: background jobs (charges, Telegram, Permesso)
  need it per user cheaply. The default matches today's container `TZ`, so the
  deploy changes nothing for existing users.
- **Exposure:** returned by `/auth/me`, so every client has it on load.
  Changed through an endpoint in the user-settings feature.
- **Validation:** `TimeZoneSchema` in contracts accepts any name
  `Intl.DateTimeFormat` can use and stores the canonical
  `resolvedOptions().timeZone`. A stored value that stops being valid reads as
  the default.
- **Auto vs manual:** in auto mode the web silently updates the account when
  the device timezone differs on dashboard load. In manual mode it shows a
  dismissible banner ("Your device is in X, your account uses Y. Switch?").
  Register sends the device timezone.
- **Per-request lookup:** `getUserTimeZone(userId)` with a small cache cleared
  on change. Not in the JWT (stale for up to 15 minutes).
- **On change:** mark the user's SSE streams dirty so a new snapshot (and
  midnight timer) is sent; the web invalidates today, weekly, workout and
  home-bank queries.
- **Subscription job:** stays hourly. Query due rows with the latest date on
  Earth (`Pacific/Kiritimati`), then keep only rows due by each user's own
  today.
- **Permesso:** seed `users.time_zone` from `permesso_subscriptions.timezone`
  where present, read from `users`, then drop its column.
- **Logs** stay in UTC.

## Plan

### 1. Foundation (no behaviour change)

- Contracts: `TimeZoneSchema`, `DEFAULT_TIME_ZONE`, `timeZone` +
  `timeZoneMode` on the `/auth/me` response, an update request schema.
- DB: the two `users` columns; migration seeds them from Permesso.
- `apps/api/src/shared/time-zone/`, the only API code that knows calendar
  days: `getUserTimeZone(userId)`, `dayFor(tz, now)` → `{ date, start, end }`,
  `dateKey(instant, tz)`, `dayRange(tz, now, n)`, `monthRange(tz, y, m)`,
  built on `@date-fns/tz` (`TZDate`). Unit tests cover DST days and a far
  timezone.
- Update endpoint in user-settings; it also marks SSE streams dirty.

### 2. API callers

- Time tracker: `serverDay` → `dayFor`; snapshot `timeZone` is the user's;
  summary helpers take `tz`.
- Workout: today range and monthly progress buckets.
- Home Bank: `todayOn(tz)`, per-user today in the charge job and upcoming
  lists, Telegram `occurredOn`.
- Permesso: read from `users`, stop writing its own column.

### 3. Clients

- `client-features`: `todayIn(tz)` and day-formatting helpers for web and
  mobile.
- Web: `useAccountTimeZone()` from the `/auth/me` query, used at every
  browser-date call site listed above.
- Settings page: searchable timezone picker with an auto/manual toggle;
  device-mismatch banner.
- Register sends the device timezone; dashboard load syncs it in auto mode.

### 4. Cleanup

- Drop `permesso_subscriptions.timezone`.
- Remove `TZ` from `docker-compose.prod.yml`.
- Run API tests under `TZ=UTC` plus one far timezone, so nothing depends on
  the server clock again.
- Update `AGENTS.md` (Date & time; time-tracker sync says "the API server
  timezone defines daily accounting") and the comment in
  `subscription-schedule.ts`.

## Built differently

- **Permesso column:** seeded and dropped in the same release, as two
  migrations (`0024` adds the `users` columns and seeds them, `0025` drops
  `permesso_subscriptions.timezone`). A seed skips `'UTC'`, that column's
  default. `PUT /permesso/schedule` no longer takes a timezone.
- **Same timezone?** Clients compare the device and account zones by their
  UTC offsets over the next year (`sameTimeZone`), not by name: Bun keeps
  aliases as given while Chrome canonicalizes them, so names alone would
  flip an auto account between `Asia/Calcutta` and `Asia/Kolkata`. Zones with
  identical rules (Rome, Paris) count as one, since days are the same.
- **"Switch" in manual mode** saves the device timezone and stays manual.
  "Not now" is remembered per device/account pair in `localStorage`.
- **On change** the web invalidates every query except `/auth/me` (which it
  updates in place): simpler than listing features, and changes are rare.
- **Weekly summary** `date` is now the start of the day in the account's
  timezone; the web formats it with that timezone.
- **Mobile** is unchanged: it has no settings yet, and its workout store
  still uses the device clock. `@my-time/client-features/time-zone` has the
  helpers it needs.

## Later

- Let the Telegram bot take a date (`/in 50 food yesterday`) to fix entries
  near midnight. Its draft already shows the date it used.
