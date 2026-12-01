# Idea: a timezone per user

Status: idea, nothing built. Written 2026-11-30, from the Home Bank bot review.

## The problem

The API decides what "today" is with its own clock. On 2026-11-30 we set
`TZ=Europe/Rome` on the API container (`docker-compose.prod.yml`, default
`Europe/Rome`, overridable in Coolify) as a quick fix, because the container
ran on UTC. That works while every user lives in one timezone. It breaks as
soon as someone travels or lives elsewhere.

Where the API's clock decides the day today:

| Feature | What depends on "today" | Code |
| --- | --- | --- |
| Time tracker | Day boundaries: sessions are split at midnight, and the daily summary is per day | `time-tracker/service.ts`, `timer-snapshot.ts`, `helpers/group-completed-work-by-day/` |
| Workout | Today's sets and goal progress | `workout/service.ts`, `workout/repository.ts` |
| Home Bank bot | The date of a `/in` or `/out` entry | `home-bank/telegram/commands.ts` (`occurredOn`) |

The web already uses the browser's local date, e.g. the Home Bank form's
default date. So the same action can land on different days depending on
whether it came from the web or from Telegram, around midnight.

Permesso already stores a timezone of its own:
`permesso_subscriptions.timezone`, refreshed from the browser when the schedule
is edited.

## Proposal

1. **Store it on the user:** `users.timezone text not null default 'Europe/Rome'`
   (IANA name). Validate with `Intl.supportedValuesOf('timeZone')` in a contracts
   schema.
2. **Fill it from the browser:** send
   `Intl.DateTimeFormat().resolvedOptions().timeZone` on login and on register,
   and show it in Settings with a way to change it (for someone who wants their
   home timezone while travelling).
3. **Use it in the API:** compute "today" and day boundaries with
   `@date-fns/tz` (`TZDate`, already used by `packages/session-sync`) and the
   user's timezone, instead of the process clock. One small helper, e.g.
   `todayFor(user)` / `dayRangeFor(user, date)`, used by all three features.
4. **Permesso:** read `users.timezone` and drop `permesso_subscriptions.timezone`,
   or keep it in sync. Decide when we get there.
5. **Then remove the container `TZ`** (or leave it only for log timestamps).

## Open questions

- Time tracker sessions already split at the old boundaries: leave history as
  it is, or re-split? (Probably leave it.)
- The SSE "server midnight" refresh on the web: it should follow the user's
  midnight instead.
- Should the Telegram bot show the date it used in its draft so a wrong
  timezone is easy to spot? (It already shows "30 Nov".)
- Tests: freeze both the clock and the timezone so day-boundary tests don't
  depend on the machine running them.
