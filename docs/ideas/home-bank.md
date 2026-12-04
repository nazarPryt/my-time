# Idea: Home Bank

Status: v1 built except turning the flag on (step 6). Steps 1-4 merged 2026-11-28, step 2 merged and step 5 (bot) written 2026-11-30. Written 2026-11-25.

## What it is

A dashboard tab where I track my own money: what comes in (income), what goes
out (expenses), and how much I have now. A Telegram bot lets me add or remove
money by typing a normal sentence, like "spent 12.50 on groceries". An AI model
reads the sentence and turns it into a transaction.

The whole feature stays behind a **feature flag**. While the flag is off, the
nav item, the page, the API routes and the bot commands are all hidden.

## Version 1 scope (keep it simple)

This section overrides everything below. Anything not listed here belongs in
"Later".

**In v1:**

- **Feature flag:** Unleash plus our wrapper, with SDK polling only. The web
  reads the flags on page load. Turning the flag on means it appears after a
  refresh.
- **Accounts:** create, rename and delete (delete only when empty). Each
  account has a name, a currency and an opening balance.
- **Categories:** starter set seeded for each user; you can add new ones.
- **Transactions:** add, edit and delete `income` or `expense` entries on the
  web.
- **Page:** account balance cards, the month's in/out/net with a month
  switcher, and the transaction list. No chart.
- **Page details:** a `[+ Add]` button opens a dialog (expense/income toggle,
  amount, category, account, date, note); the same dialog is used to edit. A
  first visit with no accounts shows a "Create your first account" card (name,
  currency, opening balance), and that account becomes the default. A
  Telegram badge in the page header shows the link's state with a dot and
  opens Connect, or Connected with a Disconnect button. The page has its own
  loading skeleton, shaped like the chosen layout.
- **Telegram:** a **separate Home Bank bot** with its own token, webhook
  and chat link. It offers `/in <amount> <category> [account]`,
  `/out <amount> <category> [account]` and `/balance`, with ✅/❌
  confirmation buttons. The Permesso bot stays as it is. Only its
  webhook/polling setup (`permesso/telegram/transport.ts`) moves to
  `shared/telegram/` so both bots reuse it. If `HOME_BANK_TELEGRAM_BOT_TOKEN`
  is unset, the bot doesn't start and the rest of the API runs normally.
- **Observability:** the log lines,
  `bank_transactions_total{action,kind,source}`,
  `feature_flag_provider_up{provider}` and one alert (provider down).

**Later (v2+), roughly in order:**

1. Live flag updates: Unleash webhook → API → SSE push.
2. Category chart on the page; rename and delete categories.
3. Telegram `/add` button wizard, `/undo` and `/month`, plus
   `telegram_bank_commands_total` and the failing-commands alert.
4. Transfers between own accounts.
5. AI parsing of free-text messages.
6. Budgets and goals, CSV import and export, multi-currency totals.
7. Subscriptions (repeating bills): see
   [home-bank-subscriptions.md](home-bank-subscriptions.md).

## Decisions (2026-11-25)

Worktree: `/home/nazar/apps/my-time-home-bank`, branch `feat/home-bank` (from `dev`).
Where this list disagrees with the sections below, this list wins.

| Topic | Decision |
| --- | --- |
| Feature flags | **Unleash, self-hosted** on the VPS (next to Grafana), in the `unleash` schema of the app database (no second database). It sits behind our own small wrapper so it can be replaced (see below). Live updates: the SDK polls (~5 s), and an Unleash webhook makes the API push a `feature-flags` event over our existing SSE stream. No paid streaming. |
| AI | **None in v1.** The bot uses commands. AI parsing comes later. |
| Telegram input | **Both:** short commands (`/in 2100 salary`, `/out 12.50 groceries card`, `/balance`, `/undo`) and a `/add` button wizard. Every entry gets a confirmation step. |
| Currency | **Per-account currency, no conversion.** Totals are shown per currency. |
| Transfers | **Not in v1.** Only income and expenses. |
| Categories | **Editable starter set** (~10 defaults per new user). |
| Page layout | **Summary on top, list below:** account cards → month in/out/net with a category chart → transaction list. |

### Feature-flag wrapper

Only the API ever talks to Unleash. The web app, the Telegram bot and our
routes go through one interface, so switching to Flagsmith or GrowthBook later
means writing one new adapter file.

```ts
// apps/api/src/shared/feature-flags/types.ts (sketch, not final)
type FeatureFlag = (typeof FEATURE_FLAGS)[number]   // from @my-time/contracts
type FlagContext = { userId: string }

interface FeatureFlagProvider {
  isEnabled(flag: FeatureFlag, ctx: FlagContext): boolean   // reads a local cache, synchronous
  onChange(listener: () => void): () => void                // drives the SSE push
  start(): Promise<void>
  stop(): Promise<void>
}
```

- `unleash-provider.ts` is the only file that imports the Unleash SDK.
- `memory-provider.ts` is for tests, and for local dev without Unleash.
- `FEATURE_FLAG_PROVIDER=unleash|memory` picks the provider at startup.
- The fallback is safe: if Unleash is unreachable, every flag counts as
  **off**.
- Everything else uses only `requireFeature('home-bank')` (the route guard),
  `GET /feature-flags` and the `feature-flags` SSE event. None of them know
  about Unleash.

### Observability

This follows `docs/observability.md`, which is the contract. The doc, the code,
the dashboards and the alerts change in the same branch, and
`bun run observability:test` must pass.

**Privacy rule:** never log or label amounts, notes, category names, account
names or the text of Telegram messages. Logs carry ids and the type of event,
never the money itself. `userId` may appear as a log field, but never as a Loki
or Prometheus label.

Logs (pino, written by the service layer, not by routes):

| `msg` | level | fields |
| --- | --- | --- |
| `bank transaction created` / `updated` / `deleted` | info | `userId`, `transactionId`, `accountId`, `kind`, `source` (`web` \| `telegram`) |
| `bank account created` / `archived` | info | `userId`, `accountId`, `currency` |
| `bank categories seeded` | info | `userId`, `count` |
| `telegram bank command handled` | info | `userId`, `command` (`in` \| `out` \| `add` \| `balance` \| `undo`), `result` (`saved` \| `cancelled` \| `invalid`) |
| `telegram bank command rejected` | warn | `chatId`, `reason` (`not-linked` \| `flag-off` \| `invalid-input`) |
| `feature flag provider started` | info | `provider` (`unleash` \| `memory`) |
| `feature flags updated` | info | `provider`, `source` (`poll` \| `webhook`) |
| `feature flag provider unreachable` | error | `provider`, `err` (from then on, every flag counts as off) |
| `feature flag webhook rejected` | warn | `reason` (bad secret or bad payload) |

Metrics (`api:9464/metrics`; every label value starts at 0 on startup):

| metric | type | labels |
| --- | --- | --- |
| `bank_transactions_total` | counter | `action` (`created` \| `updated` \| `deleted`), `kind`, `source` |
| `telegram_bank_commands_total` | counter | `command`, `result` |
| `feature_flag_provider_up` | gauge | `provider` (1 = connected, 0 = falling back to off) |
| `feature_flag_updates_total` | counter | `provider`, `source` |

The `flag` label is not needed yet. If it is added later, it stays low-cardinality
(a few flag names). Never label by user.

Dashboards (add panels to the existing ones, no new dashboard):

- `my-time-activity`: Home Bank transactions per day, split by source and
  kind, and Telegram bank commands by result.
- `my-time-jobs`: feature flag provider status (up or down) and flag updates
  (poll vs. webhook).
- `my-time-infrastructure`: the `unleash` container shows up automatically
  through cAdvisor, and its logs through Alloy. Its database shows in the
  Postgres panels.

Alerts:

- **Feature flag provider down:** `feature_flag_provider_up == 0` for 10
  minutes. All flags are then off, so Home Bank disappears. Runbook: check the
  `unleash` container and its database.
- **Telegram bank commands failing:** more than 50% `invalid` over 1 hour, with
  at least 5 commands. This would most likely be a parsing bug.

## Goals

- Record income and expenses in seconds, mostly from Telegram.
- See the balance per account and a monthly summary (in vs. out, by category).
- Fix or delete a wrong entry from the web page.
- Ship it in small pieces without other users seeing a half-finished tab.

## Not in scope (for now)

- Connecting to real banks (PSD2/open banking).
- More than one currency per account, or exchange rates.
- Shared or family budgets.
- Budgets, goals and alerts. These can come later.

## Main ideas

| Term | Meaning |
| --- | --- |
| Account | A place money lives: "Cash", "Main card", "Savings". Has a currency. |
| Transaction | A single movement: `income` or `expense`, an amount, a date, a category, a note. |
| Category | A label such as "Groceries", "Salary" or "Rent". Each user has their own list. |
| Balance | The account's starting balance plus income minus expenses. It is calculated, never stored. |

**Money is stored as integer cents** (`amount_minor`, e.g. `1250` = 12.50 €).
Floating-point numbers can't store 0.1 exactly, so adding many of them drifts.
Integers never drift.

## Feature flag

The repo has no feature flags yet, so this feature adds the first one. Keep it
small:

- **Storage:** a `feature_flags` table with `(user_id, flag, enabled)`, plus
  env defaults (`FEATURE_HOME_BANK=false`). This lets me turn it on only for my
  account in production.
- **Contract:** `packages/contracts/src/features/feature-flags/` exports
  `FEATURE_FLAGS = ['home-bank'] as const` and the response schema.
  Then a typo in a flag name is a type error.
- **API:**
  - `GET /api/v1/feature-flags` returns the current user's enabled flags.
  - An Elysia guard (`requireFeature('home-bank')`) wraps every `/home-bank`
    route and returns **404** while the flag is off. A 404 doesn't even reveal
    that the feature exists, which a 403 would.
- **Web:**
  - `NavItemType` gets an optional `flag` field, and `DashboardShell` drops nav
    items whose flag is off.
  - The `/dashboard/home-bank` route checks the flag in `beforeLoad` and
    redirects to `/dashboard` while it is off. That way, typing the URL by hand
    doesn't open the page either.
- **Telegram:** while the flag is off, the bot ignores money messages.

Hiding the button alone is not enough. The API guard is what actually protects
the data.

## Data model (Drizzle, `apps/api/src/db/schema/home-bank.ts`)

```
bank_accounts
  id uuid pk, user_id fk → users, name text, currency char(3) default 'EUR',
  opening_balance_minor bigint default 0, is_default boolean default false,
  created_at, updated_at
  unique (user_id, name)
  -- v1: no archiving; delete is only allowed when the account has no transactions

bank_telegram_links          -- the Home Bank bot's own chat link (separate from permesso)
  user_id pk fk → users, chat_id text unique null,
  link_token text unique null, link_token_expires_at timestamp null,
  linked_at timestamp null

bank_categories
  id uuid pk, user_id fk, name text, kind 'income' | 'expense',
  unique (user_id, name, kind)

bank_transactions
  id uuid pk, user_id fk, account_id fk → bank_accounts,
  category_id fk → bank_categories null,
  kind 'income' | 'expense', amount_minor bigint check (amount_minor > 0),
  occurred_on date, note text null,
  source 'web' | 'telegram', telegram_message_id text null,
  created_at, updated_at
  index (user_id, occurred_on)
  unique (user_id, telegram_message_id)   -- Telegram may deliver the same message twice
```

The amount is always positive, and `kind` gives the direction. This is
simpler than signed numbers and avoids "-(-5)" bugs.

## API (`apps/api/src/features/home-bank/`)

All routes live under `/api/v1/home-bank` and need auth and the flag.

| Method | Path | Purpose |
| --- | --- | --- |
| GET/POST/PATCH | `/accounts` | List, create, rename or archive accounts |
| GET/POST/PATCH/DELETE | `/categories` | Manage categories |
| GET | `/transactions?from&to&accountId&categoryId` | List transactions (paged) |
| POST/PATCH/DELETE | `/transactions/:id` | Add, fix or remove a transaction |
| GET | `/summary?month=2026-11` | Totals in/out, by category, balances |

The files follow the usual split: `routes.ts`, `service.ts`, `repository.ts`.
Business events such as "transaction created" are logged from the service with
`source`, never with the amount or the note, because those are private.

## Web (`apps/web/src/features/home-bank/`)

The feature is an FSD slice with `ui/`, `model/` and `api/` segments and an
`index.ts` barrel. The page lives in `src/pages/home-bank/`, with its own
skeleton.

- A balance card for each account.
- A month switcher with income, expenses and net for the month, plus a
  breakdown by category (a bar chart).
- A transaction list with inline edit and delete, and filters.
- An "Add transaction" form with amount, kind, account, category, date and
  note.
- A "Connect Telegram" button. It reuses the deep-link flow that already
  exists.

## Telegram bot + AI

### Two separate bots (decided)

Home Bank gets **its own bot** (`HOME_BANK_TELEGRAM_BOT_TOKEN` and
`HOME_BANK_TELEGRAM_WEBHOOK_SECRET`), its own webhook route and its own link
table (`bank_telegram_links`). The Permesso bot and its link stay as they are.

The only shared piece is the transport setup: webhook in production, polling
in dev. It moves from `permesso/telegram/transport.ts` to `shared/telegram/`,
and it takes the bot and the webhook path as parameters.

Unconfirmed drafts (between the command and ✅) are kept in memory with a
10-minute expiry. The API runs as a single container, so this is fine for v1.
A restart only loses drafts nobody had confirmed yet.

### Flow

```
User: "spent 12.50 on groceries yesterday with card"
  → bot finds the user by chat id, checks the home-bank flag
  → AI parser turns the text into a draft:
      { kind: expense, amount_minor: 1250, category: "Groceries",
        account: "Main card", occurred_on: 2026-11-24, note: null }
  → bot replies: "➖ 12.50 € · Groceries · Main card · 24 Nov"  [✅ Save] [✏️ Edit] [❌ Cancel]
  → user taps ✅ → transaction saved with source = 'telegram'
  → bot replies: "Saved. Main card balance: 843.20 €"
```

**The AI never writes to the database itself.** It only produces a draft, and
I confirm it with a button. The AI will sometimes misread an amount, so the
confirmation step keeps mistakes out of the books.

### AI parsing

- Use the Claude API with **tool use / structured output**. Give the model one
  tool, `record_transaction`, whose input schema is the contract's Zod schema
  converted to JSON Schema. The reply is then always valid, typed JSON rather
  than free text that has to be parsed.
- Send the user's account and category names plus today's date in the
  prompt. Then "card" maps to "Main card" and "yesterday" becomes a real date.
- Model: a small, cheap one (`claude-haiku-5-5`), set through the
  `HOME_BANK_AI_MODEL` env var. Parsing one short sentence doesn't need a big
  model.
- Validate the model's output with Zod again before showing it. If it is
  invalid, or the model isn't sure, the bot asks a follow-up question instead
  of guessing.
- New env vars: `ANTHROPIC_API_KEY` and `HOME_BANK_AI_MODEL`. Put them in the
  SOPS env files.

### Commands

| Command | What it does |
| --- | --- |
| free text | Parse it and show the draft for confirmation |
| `/balance` | Show all account balances |
| `/month` | Show this month's in, out and net |
| `/undo` | Delete my last Telegram transaction (asks first) |

### Safety and cost

- Only linked chats are served. Unknown chats get the "connect from the app"
  message.
- Rate-limit AI calls per user (e.g. 30 per hour) so a loop or a spammer can't
  run up the bill.
- `telegram_message_id` is unique, so a message Telegram delivers twice is
  saved only once.
- Don't log the message text or the AI's raw response. They contain financial
  data.
- Metrics, added to `docs/observability.md` together with the code:
  `home_bank_ai_parse_total{result="ok|invalid|error"}` and parse duration.

## Build order

Each step is its own branch, merged into `dev`, and the flag stays off in
production the whole time.

1. **Feature flags:** Unleash container and its database, the wrapper
   (Unleash and memory providers), the contract, `GET /feature-flags`, the API
   guard, nav filtering and the route guard.
2. **Shared Telegram transport:** move `transport.ts` to `shared/telegram/`.
   Permesso must keep working, so its tests stay green.
3. **Home Bank core:** schema, migrations, contracts, API routes and API tests.
4. **Web page:** accounts, transactions, monthly summary, skeleton, E2E tests
   with test ids.
5. **Home Bank bot:** linking, `/in`, `/out`, `/balance` and the
   confirmation buttons (AI comes later, see "Later").
6. Turn the flag on for my account, use it for a while, then decide whether
   to turn it on for everyone.

## Open questions

- One currency (EUR) only, or a currency per account from day one?
- Should a transfer between my own accounts (card → savings) be a separate
  kind, or two transactions?
- Is the AI also allowed to create a new category when nothing matches, or
  should it always ask?
- Should we keep any history of edits (an audit log), or is it fine to simply
  overwrite?
