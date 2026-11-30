# BairHo – project instructions

Motorcycle rental marketplace for Bangladesh. Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
Mobile-specific Expo guidance: [apps/mobile/AGENTS.md](apps/mobile/AGENTS.md). Expo changes every SDK, so check the versioned docs, not memory.

## Working rules (from the project owner, a beginner developer)

- Work milestone by milestone; never skip one; do not start the next without the owner's confirmation.
- Explain intended significant changes before making them; afterwards list files created/modified.
- Run typecheck, lint and tests and fix errors before calling a milestone complete.
- Never fake functionality. If credentials/API keys are needed, ask the owner to configure them.
- Don't delete working functionality without explaining why.
- Sample data lives only in `apps/mobile/src/dev/` (or `supabase/seed.sql`), never in production paths.
- Never put the Supabase service-role key or other secrets in the mobile app.

## Commands (run from repo root)

```bash
npm install                  # install all workspaces
npm run mobile               # start Expo dev server
npm run typecheck            # tsc across workspaces
npm run lint                 # eslint across workspaces
npm test --workspace=@bairho/mobile
```

Add mobile dependencies with `npx expo install <pkg>` from `apps/mobile` (picks SDK-compatible versions).

## Conventions

- Routes only in `apps/mobile/src/app/`; business code in `src/features/<module>/`.
- Use `AppText`/`Button`/`Screen` from `@/components/ui`; colours and sizes come from tokens (`src/theme/tokens.js`), never hard-coded hex values in screens.
- Shared logic (formatting, constants, Zod schemas, DB types) goes in `packages/shared`.
