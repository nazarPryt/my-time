# Data fetching in the web app

Data from the API lives in **TanStack Query** (`@tanstack/react-query`). Each
feature used to rebuild the same things in zustand: loading/error flags,
the Eden `{ data, error }` check, guards against stale responses, a
`refresh()` after every change, and undoing optimistic updates. Query does all
of these in one place, keyed by what was asked for, so a late response can't
overwrite newer data.

Home Bank (`apps/web/src/features/home-bank`) is the reference. Every web
feature now uses Query; the end lists what each one adds to Home Bank's patterns.

## The pieces

| Where | What |
| --- | --- |
| `src/shared/lib/query/` | `apiQueryOptions` and `apiMutationOptions` (both run `unwrap`), `ApiError`, `isApiError`, `isClientError`, `isTimeout` |
| `src/app/lib/query-client.ts` | The one `QueryClient` and its defaults |
| `src/main.tsx` | `<QueryClientProvider>` around the router |
| `src/app/routes/dashboard.tsx` | `onLeave` empties the cache |
| `features/<name>/api/` | Query keys, query options, mutation options. The only place that calls Eden |
| `features/<name>/model/` | Hooks: `useQuery`/`useMutation`, invalidation, error messages |
| `features/<name>/ui/` | Components; they call model hooks only |

## Rules

1. **API data lives only in Query.** Never copy it into zustand or `useState`.
   Derive what you need (`accounts.filter(...)`) while rendering.
2. **`api/` calls Eden only through `apiQueryOptions` / `apiMutationOptions`**,
   which run it through `unwrap`: a successful body is returned, a failure is
   thrown as an `ApiError` (which is what Query expects).
3. **Keys start with the feature name** (`['home-bank', 'month', '2026-11']`),
   defined once in `api/keys.ts`. After a change, invalidate the keys it
   affects, or write the server's response into the cache with `setQueryData`
   when it already is the new data. Never a hand-written refresh.
4. **Handle an error by checking `error.status`.** TypeScript then knows
   `error.value` (the contracts' error schema for that status); show
   `error.value.message`, or a fallback for anything else.
5. **Zustand is for browser-only state**: timers, the extension connection,
   drafts. Server-sent events write into the cache with
   `queryClient.setQueryData`.

## Exact error types

Eden types each route's errors exactly, e.g. `POST /home-bank/accounts` fails
with `{ status: 409; value: HomeBankError } | { status: 422; value: … }`.
TypeScript can't type what a function throws, so the helpers read the error
type off the Eden response and hand it to Query:

```ts
// api/mutations.ts
createAccount: apiMutationOptions((body: CreateBankAccountRequest) =>
	bank.accounts.post(body),
),

// model/use-account-form.ts
const createAccount = useCreateAccount() // useMutation({ ...homeBankMutations.createAccount, onSuccess })
const { error } = createAccount
const message =
	error && (error.status === 409 ? error.value.message : ERRORS.saveAccount)
```

Comparing with a status the route can't return (`error.status === 404` here)
is a compile error, so removing an error from the API breaks the web build
where it was handled. The types list only declared statuses; a 500 or a
dropped connection (Eden reports it as 503) still happens at runtime, which is
why every check keeps a fallback. Code that gets an unknown error can use
`isApiError(error)` (it is an `ApiRequestError` instance). To branch on a
status the route doesn't declare, such as 503 while offline, compare
`(error as ApiRequestError).status`: TypeScript rejects
`error.status === 503` when 503 isn't in the route's list.

A route that answers an error with `set.status = 409` instead of
`status(409, …)` declares nothing, so Eden types that body as data. Always
use `status()` and list the error schemas in `response`.

A 503 can also be a dropped connection, whose `value` is a `TypeError`, not
the route's schema. When a route really answers 503 (permesso's
`POST /permesso/telegram/link` when Telegram isn't configured), show its
message only when `error.value.code` is that error's code.

## Defaults (`app/lib/query-client.ts`)

| Option | Value | Why |
| --- | --- | --- |
| `retry` (queries) | once, never for a 4xx or a timeout | A 4xx (not found, conflict, signed out) gets the same answer again. A dropped connection or a 5xx during a deploy often passes a second later. A timeout already waited 15 s (`fetchJsonResponse`), and a second try would double that. The default (3 times with backoff) made error screens take ~7 s. |
| `retry` (mutations) | never | Sending a write twice could save it twice. |
| `staleTime` | 30 s | Going back to a page or month within 30 s reuses what was on screen instead of refetching. Our own changes invalidate, so this only delays changes made elsewhere. |
| `refetchOnWindowFocus` | on | Returning to the tab picks up a Telegram entry or another device's change (only for data older than `staleTime`). |
| Cache on sign-out | cleared | `dashboard.tsx` `onLeave` calls `queryClient.clear()`. Sign-out and an expired session both leave the dashboard, and nobody can sign in without leaving it, so the next user starts empty. It runs before React unmounts the old page, which is safe because `clear()` doesn't re-render mounted queries. Keep every `useQuery` under `/dashboard`: a query still mounted after `clear()` would be cut off from the cache. |

No devtools yet: `@tanstack/react-query-devtools` would add a second floating
button next to the router's. The unified `@tanstack/react-devtools` panel is
the better follow-up.

## Patterns from Home Bank

- **Options, not hooks, in `api/`.** `homeBankQueries.month(month)` returns
  `{ queryKey, queryFn }`; the model adds screen behaviour:
  `useQuery({ ...homeBankQueries.month(month), placeholderData: keepPreviousData })`.
- **Keep the old page while the next loads**: `placeholderData: keepPreviousData`
  shows the previous month (with `isPlaceholderData: true`, used to dim it)
  until the new one arrives. A month with nothing to keep (a failed one
  retrying, or any month after a failed first load) gets a skeleton of its
  own; the page skeleton is only for the first paint. Refetching a query that
  has no data puts it back to `pending`, so `isPending` covers the retry too.
- **A failed month shows its own error and retry**, never the previous
  month's rows. A reload that fails (after a change, or on window focus) keeps
  the last rows and offers the same retry.
- **Two endpoints shown as one unit** (a month's list and totals): one query
  whose request combines both responses (`fetchMonth` in `api/queries.ts`), so
  they switch together and fail together.
- **Return the invalidation from `onSuccess`** to keep the mutation pending
  until fresh data is on screen; a dialog then closes on the new balances.
- **Invalidate exactly what changed.** A transaction changes balances and
  months. The month on screen refetches; months off screen are removed with
  `removeQueries({ type: 'inactive' })` rather than refetched, so a save never
  waits for every month browsed, and going back loads them fresh instead of
  showing a deleted row. A rename writes the response with `setQueryData`.
  Creating an account also refetches categories (the first one brings the
  starter set).
- **Per-call callbacks for the UI**: `mutation.mutate(input, { onSuccess: onClose })`.
  `mutation.isPending` is the spinner, `mutation.error` the message.

## Testing

- Unit tests (`bun --filter web test`): pure helpers such as `unwrap` and the
  retry policy.
- E2E: mock the API as before. To test what happens *while* a request is in
  flight, hold its response (`holdBankResponse` in
  `e2e/dashboard/home-bank/home-bank.mocks.ts`) and `release()` it when the
  test is ready; the month-switch and sign-out specs show both.
- A paused Playwright clock (`page.clock.pauseAt`) also holds back query
  results, because Query hands them to React on a `setTimeout`. Such a test
  waits for something that doesn't come from a query (see the "checking"
  badge test in `e2e/dashboard/site-blocking/extension.spec.ts`).
- To test `staleTime`, `page.clock.install()` and then
  `page.clock.fastForward('00:31')` before going back to the page.

## Migration status

Every web feature now uses Query. Mobile keeps the workout store in
`@my-time/client-features` and has its own stores.

Already moved, each showing a pattern beyond Home Bank's:

- **releases**: `useMarkSeen` makes an optimistic change shared by two mounted
  copies of a component (written into the cache in `onMutate`, undone in
  `onError`).
- **site-blocking** (block list): `useRemoveSite` removes a row optimistically
  and puts it back on failure. Its extension connection stays in zustand, as
  browser state; Connect is two mutations (the token from the API, then handing
  it to the extension through the store's `link`), like permesso's Telegram flow.
- **permesso**: `useTelegramConnection` is a flow of two mutations, the API
  call and then waiting on a server-sent event.
- **desktop-connection**: a pairing request is used once, so its query never
  goes stale or refetches on focus (`staleTime: Infinity`), and `gcTime: 0`
  drops it when the card closes; opening the same link again loads it fresh
  (and shows that it expired).
- **time-tracker**: the 30-day chart is a plain query (`useWeeklyProgress`,
  with `select` shaping the rows). The live session and today's summary are
  cache entries with no `queryFn` (`liveQueries` in `model/live-cache.ts`):
  only the sync writes them, with `setQueryData`, after `@my-time/session-sync`
  accepts a stream snapshot or a summary read, so a late read can't overwrite
  a newer snapshot. Components only observe them. Each accepted summary also
  invalidates the chart. The store keeps what isn't server data: the ticking
  timer, `submitting`, errors, the stream's desktop status, and `loading` until
  the first snapshot. A new owner resets the entries (`resetQueries`, not
  `removeQueries`, so mounted components stay subscribed).
- **dashboard session** (`/auth/me` and feature flags): the dashboard's
  `beforeLoad` reads both with `queryClient.fetchQuery`, so navigating within
  30 s reuses them, and a session ended elsewhere or a flag flipped in Unleash
  shows up on the first navigation after that. Flags still reach the sidebar
  and flagged routes through the route context.
- **workout** (web only): `useAddSet`, `useDeleteSet` and `useUpdateGoal`
  change today's sets in `onMutate` and undo only their own change in
  `onError` (functional updates, not a snapshot, so two changes in flight
  don't undo each other). A set change invalidates every chart month
  (`workoutKeys.allProgress`), since they include today. A goal belongs to
  the account's current month only, so `useUpdateGoal` writes the saved goal
  into that one month's chart entry with `setQueryData`.
