# BairHo – project instructions

Motorcycle rental marketplace for Bangladesh. Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
Mobile-specific Expo guidance: [apps/mobile/AGENTS.md](apps/mobile/AGENTS.md). Expo changes every SDK, so check the versioned docs, not memory.

## Working rules (from the project owner, a beginner developer)

- Work milestone by milestone; never skip one; do not start the next without the owner's confirmation.
- Explain intended significant changes before making them; afterwards list files created/modified.
- Run typecheck, lint and tests and fix errors before calling a milestone complete.
- Never fake functionality. If credentials/API keys are needed, ask the owner to configure them.
- Don't delete working functionality without explaining why.
- Sample data lives only in `apps/mobile/src/mock-data/`, `apps/admin/src/mock-data/` (or `supabase/seed.sql`), never in production paths.
- Never put the Supabase service-role key or other secrets in the mobile app.
- Commits are authored by the owner only: do NOT add `Co-Authored-By: Claude` (or any AI attribution) to commit messages or PR descriptions.

## Commands (run from repo root)

```bash
npm install                  # install all workspaces
npm run mobile               # start Expo dev server
npm run admin                # start the admin dashboard (http://localhost:3000)
npm run typecheck            # tsc across workspaces
npm run lint                 # eslint across workspaces
npm test                     # unit tests across workspaces
npm run db:push              # apply new supabase/migrations to the linked project
npm run db:types             # regenerate packages/shared/src/database.types.ts
```

## Supabase

- Dev project: `bairho-dev` (Mumbai, free plan), linked via the CLI. DB password lives in `supabase/.env.local` (git-ignored).
- Every schema change is a new file in `supabase/migrations/` (`npx supabase migration new <name>`), with RLS enabled in the same migration. Never edit tables in the dashboard.
- Auth settings live in `supabase/config.jsonc`. Always run `npx supabase config diff` before `npx supabase config push`.
- The test phone number `8801700000001` / `123456` is for development only and must be removed before launch.

Add mobile dependencies with `npx expo install <pkg>` from `apps/mobile` (picks SDK-compatible versions).

## Conventions

- Routes only in `apps/mobile/src/app/`; business code in `src/features/<module>/`.
- Build screens from `@/components/ui`, `@/components/bike` and `@/components/navigation`. Colours, type and radii come from tokens (`src/theme/tokens.js`); never hard-code hex values in screens.
- Text: `AppText` with `variant`/`weight`/`tone` props. Never put colour, size or weight classes in its `className`. Use `font-jakarta-*`, not `font-bold`.
- Icons: Lucide only (`lucide-react-native`).
- Never put layout styles (width, height, margins, flex) in a `Pressable` `style={({ pressed }) => …}` function. NativeWind drops them when `className` is also set (this once stretched the Home cards off-screen). Use a wrapper `View style={{ width }}` and keep the style function for opacity/transform only.
- Tests: React Native Testing Library v14, where `render` and `fireEvent` are async (always `await` them). Reanimated is replaced in Jest by `apps/mobile/test/reanimated-mock.js`; add any newly used Reanimated APIs there.
- Shared logic (formatting, constants, Zod schemas, DB types) goes in `packages/shared`.

## Admin dashboard (`apps/admin`)

- Next.js App Router: routes only in `src/app/(dashboard)/`; build pages from `src/components/ui` (DataTable, Pagination, Tabs, Modal, Fields, StatCard, Badge).
- Colours, radii and fonts are Tailwind tokens in `src/app/globals.css` (`@theme`); never hard-code hex values in components. Icons: `lucide-react`.
- Every status shows a label and icon (`StatusBadge`), never colour alone.
- Only `src/lib/store.tsx` imports `src/mock-data`. Money figures must use the shared rules via `src/lib/finance.ts`.
- Tests: Vitest + React Testing Library (`npm test --workspace=@bairho/admin`).
