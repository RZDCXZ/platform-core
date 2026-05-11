# AGENTS.md

## Repo Basics
- Monorepo uses `pnpm@10.18.2`, Node `>=20`, Turborepo, and workspaces `apps/*` plus `packages/*`; install with `pnpm install` from repo root.
- Root `.npmrc` requires `GITHUB_TOKEN` for `@haivivi` packages from GitHub Packages; missing token can break installs even when most deps are workspace-local.
- Use Turborepo filters with package names, e.g. `pnpm dev --filter @haivivi/auth`, `pnpm lint --filter @haivivi/portal-web`, `pnpm test --filter @haivivi/auth`.

## Commands
- Root scripts: `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm gen:sdk`, `pnpm format`; CI effectively does package/SDK builds first, then lint, then tests.
- Build shared packages/SDKs before app validation when dependency types may be stale: `turbo build --filter=@haivivi/*-sdk-ts-fetch --filter=@repo/* --force`.
- Backend unit tests are Jest per service; run a focused test by filtering the service and passing Jest args, e.g. `pnpm --filter @haivivi/auth test -- path/to/file.spec.ts`.
- Next/CRA apps expose `type-check` locally but root CI does not call it directly; run `pnpm --filter @haivivi/portal-web type-check` or the touched frontend package when changing types.

## Architecture
- Backend apps are NestJS services in `apps/{auth,aiot,pal,palapp,palgear,pms,portal,push}` with entrypoints `src/main.ts` and modules `src/app.module.ts`; default local ports are auth `9527`, aiot `9528`, pal `9529`, pms `9530`, portal `9531`, push `9532`, palgear `9533`, palapp `9534`.
- Frontends are mixed: `apps/portal-web`, `apps/www-web`, and `apps/www-com` are Next.js; `apps/admin-web` is CRA/CRACO.
- Shared backend code lives in `packages/shared-module`; general TS utilities live in `packages/ts-utils`; generated fetch SDKs live in `packages/*-sdk-ts` but publish as `@haivivi/*-sdk-ts-fetch`.
- `@repo/ts-utils/env` loads `.env.${NODE_ENV}` then `.env` from the current working directory, so backend services should be run from their app directory or via package scripts.

## Local Services
- Backend development/test dependencies are in `docker-compose.yml`: MongoDB `27017`, EMQX/MQTT `1883`, Redis `6379`, Redis LRU `6380`, Memcached `11211`, Bull Board `9000`.
- For local backend preset data, create `apps/auth/.env` with `PRESET_ENABLED=true`, run `docker-compose up -d`, start auth first, then dependent services.
- Some backend `dev` scripts run `scripts/startup-dependency.js` and honor `WAIT_FOR_SERVICE` URLs from the service `.env`.

## OpenAPI And SDKs
- Nest services write `openapi.json` only when `NODE_ENV=development`; CI checks that changed backend code keeps `apps/<service>/openapi.json` and `packages/<service>-sdk-ts` in sync.
- Regenerate a service SDK with `pnpm gen:sdk --filter @haivivi/<service>`; the service `openapi-ts.config.ts` writes into `../../packages/<service>-sdk-ts/src`.
- `gen:sdk` also runs the service `fix:heyapi` script, changing generated `ThrowOnError` defaults from `false` to `true`; do not hand-edit generated SDK output.

## Frontend Notes
- Tailwind versions intentionally differ: `www-web` and `www-com` use Tailwind v3 with `@tailwind` directives; `portal-web` uses Tailwind v4 with `@import "tailwindcss"` and `@tailwindcss/postcss`.
- `www-web` and `www-com` use Lingui; after changing translatable text run `pnpm --filter @haivivi/www-web i18n:extract` or `@haivivi/www-com`, edit `.po`, then run the matching `i18n:compile`.
- `apps/admin-web` has a repo-specific filename convention documented in its README: use all-lowercase-with-dashes for files.

## CI And PR Gotchas
- PR CI runs change detection; backend changes trigger local service startup, OpenAPI/SDK drift checks, filtered unit tests, then all backend e2e tests.
- PR bodies can override deployment env with lines like `+env:DEPLOY=preview`; changes detection can be bypassed by `BUILD_ALL=true` via the same PR-env mechanism.
- Husky runs `pnpm lint` on pre-commit; commit messages use conventional commit types and PR titles must have lowercase subjects.
