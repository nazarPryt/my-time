# Home Bank layouts

The Home Bank page can look several ways; each user picks one in Settings
(saved to the account through `features/user-settings`, `GET/PATCH /settings`).
Every layout lives in its own folder here and can be deleted on its own.

## The contract

A folder `layouts/<id>/` is a layout when it has:

- `meta.ts`: `export const meta: HomeBankLayoutMeta = { id, name, description, thumbnail, icon }`.
  `id` is the folder name and one of `HOME_BANK_LAYOUTS` (`packages/contracts/src/features/home-bank/layout.ts`).
  `description` is one short line shown under the name in Settings.
  `icon` is a `lucide-react` icon for the layout switcher in the Home Bank
  header, which shows `name` as its tooltip and saves the pick like Settings.
- `layout.tsx`: `export function Layout({ bank }: HomeBankLayoutProps)`.
- `skeleton.tsx`: `export function LayoutSkeleton()`, the layout's own shape
  in grey `Skeleton` blocks (`@/shared/ui/skeleton`), with the same width and
  breakpoints as `layout.tsx`. The page wraps it in the `SkeletonStatus` that
  announces "Loading…", so draw shapes only. Skeletons load with the page (not
  lazily), so keep them small and import nothing heavy. The page shows it
  while Home Bank and the layout's code load; on a cold load, before the
  saved setting arrives, it shows the skeleton of the layout this browser
  showed last (`lib/last-layout.ts`).
- `thumbnail.webp`: the layout on a computer (1440×900 screenshot of the
  page area right of the sidebar and below the header, scaled to 360×224).

`registry.ts` finds the folders with `import.meta.glob`; nothing else needs to
change to add one. Each layout's code loads only when it is shown. The page
handles loading, errors and "create your first account" before it renders a
layout, so `Layout` always gets loaded accounts and categories and at least
one account (`bank` is `useHomeBank()`: month, accounts, categories, the
month's transactions and summary, plus their loading/error flags).

The page gives the layout the area under the header with `p-4 sm:p-8`
padding and no width limit; set your own (`max-w-…` / `mx-auto`). Content
the page renders inside the layout must stay inside it (fixed bars and sheets
are fine).

## Independence (checked by `layouts.test.ts`)

- A layout imports the slice's shared code (`../../model`, `../../lib`,
  `../../ui`, `../../api`, `../../test-ids`, `../layout-contract`) and
  `@/shared`, never another layout's folder.
- Shared code never imports a layout.
- Anything only your layout uses stays in your folder, subfolders welcome.
  If you need something another layout has, copy it into your folder rather
  than importing it.
- Don't change shared files for one layout. If a shared file needs a change
  that every layout benefits from, keep it small and say so in the commit.

## Shared pieces to use

- `model/use-home-bank-mutations.ts`: save/delete transactions, accounts,
  categories (they refresh balances and the month for you).
- `model/use-delete-with-undo.ts`: delete at once with an "Undo" toast;
  the convention for deleting a transaction in new layouts.
- `model/use-transaction-form.ts`, `ui/transaction-dialog.tsx`: the existing
  add/edit form and dialog, if a layout wants them.
- `ui/account-dialog.tsx` (create/rename), `ui/error-with-retry.tsx`.
  Telegram is not a layout's job: the page header shows it for every layout
  (`ui/telegram-badge.tsx`).
- Subscriptions: each layout shows them in its own way. `model/use-subscriptions.ts`
  gives the data (loaded on its own; show a skeleton and a retry inside your
  section), the monthly cost label and the actions; render
  `ui/subscription-dialogs.tsx` once for the form and delete confirmation, and
  `ui/subscription-menu.tsx` (or your own buttons) per item. Never calculate
  due dates: use `nextDueOn`, `daysUntilDue`, `upcomingDueOn`, `dueSoon` and
  `monthlyCostMinor` from the API.
- `ui/category-icon.tsx`, `lib/category-style.ts`: each category's icon and
  colour, the same in every layout.
- `lib/group-by-day.ts`, `lib/day-label.ts` ("Today", "Yesterday"),
  `lib/format-money.ts`, `lib/month.ts`.
- `toast` from `@/shared/ui/toaster` for short messages.

Money is in minor units with the account's currency; amounts typed by the
user go through `parseAmountToMinor` from `@my-time/contracts`. Dates use
`date-fns`.

## Tests

- Unit tests next to the code (`*.test.ts`, `bun test src`).
- E2E specs in `apps/web/e2e/dashboard/home-bank/layouts/<id>/`, reusing
  `../../home-bank.mocks.ts` and `home-bank.fixtures.ts`; open your layout with
  `mockHomeBankLayout(page, '<id>')` from `e2e/support/user-settings.mocks.ts`.
  Include one spec that picks the layout in Settings and finds it on Home Bank.
- When another checkout's dev server holds port 5173, run specs on your own
  port: `E2E_WEB_PORT=518x E2E_SKIP_REMOTES=1 bun --filter web test:e2e -- e2e/dashboard/home-bank e2e/dashboard/settings`.
- Test ids for a layout go in a `test-ids.ts` inside its folder, prefixed
  `home-bank-<id>-`.

## Removing a layout

1. Delete `layouts/<id>/` and `apps/web/e2e/dashboard/home-bank/layouts/<id>/`.
2. Remove `<id>` from `HOME_BANK_LAYOUTS`. If it was
   `DEFAULT_HOME_BANK_LAYOUT`, choose another default. Accounts that had it
   saved get the default (the API and the page both fall back).
