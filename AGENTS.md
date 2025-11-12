# Repository Guidelines

## Project Structure & Module Organization
- Monorepo is managed by pnpm; bootstrap from the root so workspace links resolve.
- `apps/api` hosts the NestJS backend (modules under `src/**` with feature folders and co-located `tests`).
- `apps/client` is a Nuxt 3 SPA; shared UI state lives in `composables/` and assets in `assets/`.
- `packages/` contains reusable libraries: `schema` (Drizzle models), `db` (migrations), `game-data-sdk`, `docs`, and `xingrong-courses`; keep cross-cutting logic here.
- `scripts/` and `docker-compose.yml` hold release helpers and local infra wiring; update alongside code changes that rely on them.

## Build, Test & Development Commands
- `pnpm install` installs workspace dependencies; rerun when adding packages to keep lockfile in sync.
- `pnpm dev:serve` starts the API after regenerating schema; use alongside `pnpm dev:client` for full-stack development.
- `pnpm build:server` and `pnpm build:client` produce production bundles; run both before tagging releases.
- `pnpm db:init` applies Drizzle migrations (use `:test` or `:ci` variants for isolated databases).
- `pnpm docker:start` provisions the Postgres/Redis stack defined in `docker-compose.yml`; tear down with `pnpm docker:down`.

## Coding Style & Naming Conventions
- Follow `.editorconfig`: UTF-8, LF endings, two-space indentation, 100-character lines.
- `pnpm format` applies Prettier with Tailwind and import-sorting plugins; run `pnpm format-check` in CI mode.
- TypeScript classes, Nest providers, and Vue components use PascalCase; files and directories stay kebab-case.
- Keep shared barrel exports in `index.ts` files; prefer named exports to match sort-import rules.

## Testing Guidelines
- Use `pnpm test` for the full suite (Nest Jest + Nuxt Vitest); ensure it passes before pushing.
- API unit specs live under `apps/api/src/**/tests/*.spec.ts`; create matching e2e specs via `pnpm -F api test:e2e`.
- Frontend specs reside in `apps/client/**/tests/*.spec.ts`; run focused iterations with `pnpm -F client test:unit:watch`.
- Capture coverage via `pnpm -F api test:cov`; add regression cases when touching Drizzle schemas or service logic.
- Smoke the client e2e flow with `pnpm -F client test:ci` before release candidates.

## Commit & Pull Request Guidelines
- Follow Conventional Commits (`feat:`, `fix:`, `chore:`, etc.) so `conventional-changelog` stays accurate.
- Scope commit bodies with the workspace package (e.g., `fix(api): ...`) and mention related issues.
- Before opening a PR, run formatting, targeted tests, and update docs or schema snapshots as needed.
- PRs need a clear summary, validation notes, screenshots for UI changes, and any DB migration callouts.

## Environment & Operations Notes
- Target Node.js >= 20.12.2 and pnpm 9; align via `.node-version` and `packageManager`.
- Maintain `.env` files for API, client, and tooling; never commit secrets or the generated `logto_db_init_data`.
- Use `pnpm db:studio` for schema inspections and `packages/db` migration scripts to evolve the database.
- The release pipeline (`scripts/release.ts`) and docs (`pnpm docs:dev`) rely on the workspace being in sync; update versions atomically.
