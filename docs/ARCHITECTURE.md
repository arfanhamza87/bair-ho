# BairHo Architecture

Motorcycle rental marketplace for Bangladesh. Renters book verified bikes from individual owners; a helmet is mandatory on every booking; every renter passes ID and driving-licence verification.

## Product decisions (confirmed 2026-11-30)

| Topic | Decision |
|---|---|
| Helmets | BairHo supplies helmets from its own stock; owners may also offer their own helmets for rent. A passenger helmet is mandatory too. |
| Login | Phone OTP only. Email/test OTP is acceptable during development. |
| Payments | Online payment from launch (SSLCommerz / bKash). |
| Rental units | Hourly, daily and weekly pricing. |
| Handover | Doorstep delivery supported; renter's papers (NID, licence) are checked on the spot at handover. |
| Language | English only. |
| Listers | Individuals and rental shops (business owners) can both list. |
| Deposit / commission | Not decided yet, so stored as admin-configurable platform settings, not hard-coded. |

Still to clarify before the milestones that need them: whether the passenger helmet is required on every booking or only when riding with a passenger (M8), and who performs doorstep delivery, owner or BairHo staff (M8/M10).

## System overview

```
Mobile app (Expo, renter + owner)      Admin dashboard (Next.js, staff)
  anon key + user JWT                    service-role key on the SERVER only
            \                                   /
             v                                 v
   Supabase: Auth | Postgres + RLS | Storage | Edge Functions
             |
   Payment gateway (SSLCommerz/bKash) · Expo Push · SMS gateway · Google Maps
```

**Core rule:** the app reads data through Row-Level Security. Anything involving money, trust or availability (pricing, booking creation, payment confirmation, KYC decisions) runs in Postgres functions or Edge Functions. The client never decides a price or a status.

## Repository layout

```
apps/mobile/         Expo app (SDK 58, Expo Router, NativeWind)
  src/app/           Routes only. Every file is a screen; _layout.tsx defines navigators
  src/components/ui/ Reusable UI primitives (AppText, Button, Screen, EmptyState…)
  src/features/      One folder per business module (components/ hooks/ api.ts schemas.ts)
  src/theme/         Design tokens (tokens.js = single source of truth)
  src/config/        Validated environment config
  src/utils/         Pure helpers
  src/lib/           Clients (Supabase, query client), added in M1
  src/dev/           Development-only sample data (never imported by production code)
apps/admin/          Next.js admin dashboard (M6)
packages/shared/     Code shared by app, admin and server: constants, formatting, Zod schemas, DB types
supabase/            Migrations, Edge Functions, RLS tests, dev seed (M1+)
docs/                This file and decision notes
```

## Technology decisions

| Concern | Choice | Notes |
|---|---|---|
| App framework | Expo SDK 58, React Native 0.88, TypeScript 6 (strict, `noUncheckedIndexedAccess`) | |
| Navigation | Expo Router, JS `Tabs` + Ionicons | Same appearance on Android/iOS, fully themable |
| Styling | NativeWind 4.2.7 + Tailwind CSS 3.4 | NativeWind v5 was still RC at M0 |
| Design tokens | `apps/mobile/src/theme/tokens.js` | Feeds both Tailwind classes and `@/theme` |
| Server state | TanStack Query (M1+) | |
| Client state | Zustand (when needed) | |
| Validation | Zod 4 | Shared via `packages/shared` |
| Backend | Supabase (Auth, Postgres, Storage, Edge Functions) | |
| Tests | Jest (`jest-expo`); RLS tests in M3 | |

## Authentication (M1)

- Phone OTP via Supabase Auth; numbers are normalised to E.164 (`+8801XXXXXXXXX`) in `packages/shared/src/phone.ts`.
- Sessions are stored encrypted on the device (AES key in SecureStore, ciphertext in AsyncStorage).
- Access rules in `src/app/_layout.tsx` (`Stack.Protected`):
  - Guests can browse the tabs; account-only screens show a sign-in prompt.
  - Sign-in screens exist only while signed out.
  - A signed-in user without a name is sent to `complete-profile` first.
- `profiles` row created by a trigger on `auth.users`; users can update only `full_name` and `avatar_url` (column grants + RLS).
- Development uses a test number with placeholder Twilio settings (no SMS cost). Production will use a Send SMS Hook with a Bangladeshi SMS gateway.

## Design tokens

- `primary.600` `#C93C16` is the solid brand colour for buttons/text with white (5.07:1, WCAG AA).
- `primary.500` `#F05A28` is for accents and large display text only (3.39:1 on white).
- `ink.*` is the neutral scale; `success/warning/danger/info.600` are AA-compliant text colours.
- Minimum touch target: 48px.
- Light theme only for now; dark mode is a later design-system task.

## Data model (planned, built in M3)

- `profiles` 1-1 `auth.users`; admins in a separate `admin_users` table
- `verification_submissions` → `verification_documents` (private bucket)
- `brands` → `bike_models` → `bike_categories`; `bikes` (owner) → images, documents, pricing, availability blocks
- `helmets` (owner) ↔ `booking_helmets` ↔ `bookings` (≥1 helmet enforced server-side)
- `bookings`: `tstzrange` period with an EXCLUDE constraint so overlaps are impossible; `booking_status_events` audit trail
- `payments`, `payouts`, `inspections` + photos, `reviews`, `disputes`, `notifications`, `push_tokens`, `admin_audit_log`

Booking states: `pending_payment → requested → confirmed → active → completed → closed`, plus `rejected`, `cancelled`, `expired`, `disputed`.

Storage buckets: public `bike-images`, `avatars`; private `kyc-documents`, `bike-documents`, `inspection-photos` (signed URLs only).

## Security rules

- Never ship the Supabase service-role key or any secret in the mobile app. `EXPO_PUBLIC_*` values are public.
- RLS enabled on every table from its first migration, with tests.
- Payment webhooks are verified with the gateway and processed idempotently.
- KYC documents: private bucket, short-lived signed URLs, access audited.

## Milestones

M0 Foundation · M1 Supabase & Auth · M2 Design system & shell · M3 Core schema + RLS · M4 Catalog · M5 KYC · M6 Admin v1 · M7 Owner listings · M8 Booking engine · M9 Payments · M10 Trip lifecycle · M11 Notifications · M12 Maps · M13 Hardening · M14 Release
