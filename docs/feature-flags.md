# Feature flags

Flags hide unfinished features per user. Flags are managed in a self-hosted
**Unleash**, but only one API file knows that: everything else goes through our
own small interface, so the service can be replaced later.

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#14161c",
    "lineColor": "#9aa5b1",
    "edgeLabelBackground": "#1c1f26",
    "textColor": "#e2e8f0",
    "fontSize": "14px"
  },
  "flowchart": { "curve": "basis", "nodeSpacing": 40, "rankSpacing": 55 }
} }%%
flowchart TB
    you(["👤 You"])
    unleash("Unleash<br/><i>UI + server, :4242</i>")

    subgraph api["API"]
        provider("UnleashFeatureFlagProvider<br/><i>isEnabled(flag, { userId })</i>")
        flagsRoute("GET /api/v1/feature-flags<br/><i>{ enabled: [...] } for the current user</i>")
        macro("flagged routes<br/><i>{ feature: 'home-bank' } → 404 while off</i>")
    end

    web("web<br/><i>hides nav items, guards routes</i>")

    you -->|"flips a flag"| unleash
    provider -->|"polls every 5 s"| unleash
    flagsRoute -->|"asks"| provider
    macro -->|"asks"| provider
    web -->|"loads flags on dashboard navigation"| flagsRoute
    web -->|"calls"| macro

    classDef person fill:#1a365d,stroke:#63b3ed,color:#ffffff,stroke-width:1px
    classDef localComp fill:#2b6cb0,stroke:#90cdf4,color:#ffffff,stroke-width:1px
    classDef coolComp fill:#276749,stroke:#68d391,color:#ffffff,stroke-width:1px
    classDef store fill:#553c9a,stroke:#b794f4,color:#ffffff,stroke-width:1px
    classDef secret fill:#9c4221,stroke:#f6ad55,color:#ffffff,stroke-width:1px
    classDef external fill:#4a5568,stroke:#a0aec0,color:#ffffff,stroke-width:1px

    class you person
    class web localComp
    class provider,flagsRoute,macro coolComp
    class unleash external

    style api fill:#1a1d24,stroke:#3d4451,color:#e2e8f0
```

## The pieces

| Where | What |
| --- | --- |
| `packages/contracts/src/features/feature-flags/` | `FEATURE_FLAGS` (every flag name), the `/feature-flags` response, the 404 body |
| `apps/api/src/shared/feature-flags/types.ts` | `FeatureFlagProvider`: `isEnabled`, `onChange`, `start`, `stop` |
| `…/unleash-provider.ts` | The only file importing `unleash-client` |
| `…/memory-provider.ts` | Flags in memory: tests and local dev |
| `…/require-feature.ts` | `featureMacro`: `{ feature: 'home-bank' }` = `auth: true` + 404 while off |
| `apps/api/src/features/feature-flags/routes.ts` | `GET /api/v1/feature-flags` → `{ enabled: [...] }` for the current user |
| `apps/web/src/features/feature-flags/` | `fetchFeatureFlags`, `filterByFeatureFlags`, `requireFeatureFlag` |
| `apps/web/src/app/lib/load-dashboard-session.ts` | The dashboard's `beforeLoad`: loads the flags into the route context on every dashboard navigation |
| `apps/web/src/app/routes/dashboard/home-bank.tsx` | Example of a flagged page: Home Bank |

Hiding a nav item is only cosmetic. The API returns 404 for a flagged route
while the flag is off, and that is what protects the data.

When Unleash is unreachable, every flag is **off** until the first successful
sync. After that, the SDK keeps the last definitions it received (nothing is
cached to disk). `feature_flag_provider_up` and the "Feature flag provider
down" alert cover it (docs/observability.md).

## Using a flag

1. Add the name to `FEATURE_FLAGS` in contracts. It must match the Unleash flag
   name exactly.
2. API: put the feature's routes in `.use(featureMacro).guard({ feature: '<flag>' }, …)`.
   Elsewhere (a bot command, a job) call `featureFlags.isEnabled('<flag>', { userId })`.
3. Web: set `flag: '<flag>'` on the nav item in `NAV_ITEMS`. In the page route's
   `beforeLoad`, call `requireFeatureFlag(context.featureFlags, '<flag>')`.
4. Tests: the memory provider starts with everything off.
   - API: `featureFlags.enable('<flag>', [userId])`, then `reset()` in `afterEach`.
   - E2E: `mockFeatureFlags(page, ['<flag>'])` (`e2e/support/feature-flags.mocks.ts`)
     after the dashboard fixture; the later route wins. See `e2e/dashboard/home-bank/`.

## Local development

The default needs nothing: `FEATURE_FLAG_PROVIDER=memory`, and
`FEATURE_FLAGS_ENABLED=home-bank` turns a flag on for everyone.

To try real Unleash in one go:

```bash
bun run dev:unleash   # Docker → .env → Postgres → Unleash → missing flags → api + web + quiz
```

It creates every flag from `FEATURE_FLAGS` that Unleash doesn't have yet
(switched off, 100% rollout in **development**), then runs the dev servers with
`FEATURE_FLAG_PROVIDER=unleash` without touching `apps/api/.env`. Switch a flag
on in the UI and the API sees it within about 5 seconds.

By hand instead:

```bash
bun run docker:unleash   # Postgres + the `unleash` schema + Unleash on http://localhost:4242
```

1. Log in to http://localhost:4242 with `UNLEASH_ADMIN_USER` /
   `UNLEASH_ADMIN_PASSWORD`.
2. Create the flag (project `default`) and enable it in **development**.
3. Add a strategy with a `userId` constraint, or 100% rollout for everyone.
4. Set `FEATURE_FLAG_PROVIDER=unleash` and restart `bun run api:dev`.

The admin user and `UNLEASH_API_TOKEN` (format
`<project>:<environment>.<secret>`, e.g. `default:development.<secret>`) are
created only on Unleash's very first boot.

## Production (Coolify)

`docker-compose.prod.yml` runs:
- `unleash-schema-init`: a one-shot job that runs `CREATE SCHEMA IF NOT
  EXISTS unleash` in the app database, then exits.
- `unleash` (`unleashorg/unleash-server`, internal port 4242).

Unleash shares the app database (`POSTGRES_DB`) but keeps its ~110 tables in
the `unleash` schema (`DATABASE_SCHEMA=unleash`). Our tables stay in `public`
and Drizzle's bookkeeping in `drizzle`, so backups cover both and there is no
second database.

The schema must exist **before** Unleash's first boot. If it doesn't, Postgres
silently falls back to `public` and Unleash creates tables like `users` next to
ours. That is why Unleash waits for `unleash-schema-init`. Never point Unleash
at the app database without `DATABASE_SCHEMA`.

`unleash-schema-init` runs again on every deploy (a no-op once the schema
exists) and then shows as exited. That is expected: Coolify leaves
`restart: "no"` services out of the app's status, so the app doesn't show as
degraded. Don't add Coolify's `exclude_from_hc` key: plain `docker compose`
rejects it, and CI builds the images from this file.

Set these in Coolify (and in `apps/api/.env.production.enc`) **before the first
deploy that includes Unleash**:
- Without `UNLEASH_API_TOKEN` the API refuses to boot (its env check fails).
- Without `UNLEASH_ADMIN_PASSWORD`, Unleash's first boot creates `admin` with
  its public default password `unleash4all`, on a public URL.

| Variable | Value |
| --- | --- |
| `UNLEASH_API_TOKEN` | `default:production.<openssl rand -hex 32>` |
| `UNLEASH_ADMIN_USER` | admin login (default `admin`) |
| `UNLEASH_ADMIN_PASSWORD` | a strong password; it applies only on the first boot, so change it later in the UI |
| `UNLEASH_DOMAIN` | public hostname of the UI, e.g. `flags-my-time.<domain>` |

In Coolify, route `UNLEASH_DOMAIN` to the `unleash` service on port 4242. The
API reaches Unleash over the compose network (`http://unleash:4242/api/`), so
the API never depends on the public URL.

`INIT_BACKEND_API_TOKENS` only works while Unleash has no tokens yet, so
changing `UNLEASH_API_TOKEN` later takes three steps:
1. Create the new backend token in the Unleash UI (**API access**).
2. Put it in Coolify.
3. Redeploy the API.

If the API ever sees a 401/403 from Unleash, the SDK stops polling for good.
The "Feature flag provider down" alert fires, and only an API restart retries.

To turn a feature on for yourself:
1. In Unleash, open the flag and go to the **production** environment.
2. Add a strategy with the constraint `userId IN <your user id>` and enable it.

Your user id is the `id` returned by `/api/v1/auth/me`, or `users.id`. The API
picks the change up within about 5 seconds. The web app shows it on the next
navigation or refresh.
