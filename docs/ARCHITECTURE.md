# BairHo Architecture

Motorcycle rental marketplace for Bangladesh. Renters book verified bikes from individual owners; a helmet is mandatory on every booking; every renter passes ID and driving-licence verification.

## Product decisions (confirmed 2026-11-30)

| Topic | Decision |
|---|---|
| Helmets | BairHo supplies helmets from its own stock; owners may also offer their own helmets for rent. **Two helmets (rider + passenger) are required on every booking**, even for solo riders. |
| Login | Phone OTP only. Email/test OTP is acceptable during development. |
| Payments | Online payment from launch (SSLCommerz / bKash). |
| Rental units | Hourly, daily and monthly pricing (monthly replaced weekly per the M4 brief). |
| Handover | Doorstep delivery supported. **BairHo staff** deliver the bike and check the renter's papers (NID, licence) on the spot at handover. |
| Language | English only. |
| Listers | Individuals and rental shops (business owners) can both list. |
| Security deposit | **Refundable, 50% of the rental total** (hours/days/months × rate), paid on top of the rental and returned after the return inspection. |
| Commission | **30% of the rental total, taken from the owner** (owner receives 70%). Renters see listed prices unchanged. |
| Renter service fee | **Flat ৳500 per booking**, refunded only under the cancellation policy, in addition to the owner's 30% commission. Not part of the deposit calculation. |
| Delivery fee | **৳150** flat for doorstep delivery by BairHo staff (pickup is free). |
| Handover hours | **7:00 AM – 10:00 PM** for pickup and return. |
| Cancellation | **Full refund 24 h or more before pickup; within 24 h, 50% of the charges** (rental, helmets, delivery and service fee) are refunded. The security deposit is always returned in full. `refundForCancellation` / `CANCELLATION_POLICY` in `packages/shared/src/booking.ts`. |
| Listing a bike | Owners must submit their **identity verification** and the bike's **registration papers** (registration certificate front/back and tax token; insurance optional). **6 photos required** (front, back, both sides, dashboard, engine; up to 4 extra). Models not in the list are allowed (**Other**, checked by admin). **No age limit** on bikes. Rules in `packages/shared/src/listing.ts`. |
| Owner acceptance | Booking requests must be **accepted by the owner within 12 hours** (or before pickup if sooner); unanswered requests expire and the renter is fully refunded. The renter side still confirms instantly in the preview and will change to "Waiting for owner". |
| Late-cancel share | When a renter cancels within 24 h, the owner gets **70% of the rental part BairHo keeps** (50% of the rental). Early cancellations pay the owner nothing (full refund). |
| Payouts | **Weekly to bKash**, every Monday for the previous Monday–Sunday. Rules in `packages/shared/src/owner.ts`. |
| Money rules in code | `packages/shared/src/pricing.ts` (`securityDeposit`, `platformCommission`, `ownerPayout`). Rates are defaults that become admin-configurable. |

Still open: helmet fee amount (sample ৳50 per helmet per day), late-return, fuel and damage policies.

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
  src/components/ui/ Generic UI (AppText, buttons, CustomInput, SearchBar, PriceTag, Rating,
                     StatusBadge, SectionHeader, LoadingSkeleton, EmptyState, ConfirmationModal)
  src/components/bike/ Bike-specific UI (BikeCard, BikeImage, CategoryCard, BikeCardSkeleton)
  src/components/navigation/ CustomHeader, BottomNavigation (custom tab bar)
  src/features/      One folder per business module (components/ hooks/ api.ts schemas.ts)
  src/theme/         Design tokens (tokens.js = single source of truth)
  src/config/        Validated environment config
  src/utils/         Pure helpers
  src/lib/           Clients (Supabase, query client), added in M1
  src/constants/     App constants (brand, bike categories)
  src/hooks/         Shared React hooks (fonts…)
  src/types/         UI-level TypeScript types
  src/mock-data/     Development-only sample data (never imported by production code)
apps/admin/          Next.js admin dashboard (frontend preview built in M12)
  src/app/(dashboard)/ Routes only (Overview, users, listings, catalogue, helmets, bookings, payments…)
  src/components/    ui/ (Button, Card, Badge, DataTable, Pagination, Tabs, Modal, Fields), layout/, charts/
  src/features/      Page-specific pieces (users, listings, catalog)
  src/lib/           store.tsx (demo store), finance.ts (money figures), table.ts, format.ts, types.ts
  src/mock-data/     Development-only sample data (only lib/store.tsx imports it)
packages/shared/     Code shared by app, admin and server: constants, formatting, Zod schemas, DB types
supabase/            Migrations, Edge Functions, RLS tests, dev seed (M1+)
docs/                This file and decision notes
```

## Technology decisions

| Concern | Choice | Notes |
|---|---|---|
| App framework | Expo SDK 58, React Native 0.88, TypeScript 6 (strict, `noUncheckedIndexedAccess`) | |
| Navigation | Expo Router Tabs with custom `BottomNavigation` | Same appearance on Android/iOS |
| Icons | Lucide (`lucide-react-native` + `react-native-svg`) | One icon set app-wide |
| Font | Plus Jakarta Sans (`@expo-google-fonts`) | One family per weight: `font-jakarta-*` |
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

### Auth screens (M2, phone OTP only, real Supabase; no passwords)

- `welcome` → **Create account** (`register`) / **Log in** (`sign-in`) / **Browse as guest**.
- **Log in** sends the code with `shouldCreateUser: false`. Unknown numbers get `otp_disabled` (no SMS) and are offered **Create account**.
- **Register** collects name, phone and an optional email (stored in `profiles.email`, for receipts, not sign-in). After the code is verified, details are written only into empty fields (`applyRegistrationDetails`), so existing accounts are never overwritten.
- `verify-otp` (six-box `OtpInput`) → `verified` (success screen) → app. `AuthProvider.flowActive` keeps the auth screens open after the session appears, until the user taps **Start exploring**.
- **Keep me signed in**: device-local flag (`bairho.auth.remember.v1`). When off, the stored session is ended on the next app start.
- Deliberately not built: passwords, forgot password and social-login placeholders (owner decision: phone OTP only).

## Design system (M2)

Dark, premium theme. Tagline: "Ride Your Way. Rent Your Freedom."

- Tokens live in `apps/mobile/src/theme/tokens.js`: surfaces (`surface`, `surface-secondary`, `surface-card`), `accent` red, `content` text colours, status colours, type scale, radii.
- Contrast (WCAG AA): filled buttons use `accent-strong` #D32F2F (white text 4.98:1), because brand red #E53935 is 4.23:1. Small red text uses `accent-text` #FF5A55. `content-muted` is for placeholders and decoration only.
- `AppText` takes `variant` / `weight` / `tone` props. Don't pass colour, size or weight classes via `className` (conflicting NativeWind classes don't reliably override).
- Minimum touch target: 48px. Animations respect the system reduce-motion setting.
- Development showcase: `/showcase`, reachable from Explore in development builds only.

## Start-up and first-run flow (M2)

1. Native splash: plain `#101114` (no image) until the brand font loads.
2. `AnimatedSplash` (in-app): logo, tagline and a loading bar for at least 1.4s while session, profile and onboarding state load, then a fade into the app.
3. First launch, signed out: `/onboarding` (3 slides with Skip / Previous / Next / Get Started) → `/welcome` → **Continue with phone** (`/sign-in`) or **Browse as guest** (tabs).
4. "Onboarding completed" is a device-local AsyncStorage flag (`bairho.onboarding.completed.v1`); signed-in users never see onboarding. The showcase has a development **Reset onboarding** button.

## Home, Explore and bike details (M4 frontend, sample data)

- Tabs: **Home**, **Explore**, **Bookings**, **List Bike**, **Profile**. Stack screens: `bike/[id]`, `notifications`.
- **Data layer:** `src/features/bikes/api.ts` is the ONLY reader of `src/mock-data/` (categories, models, areas, listings, shaped like the future tables). `BIKE_DATA_SOURCE = 'sample'` shows a "Sample listings" notice. Switching to Supabase means replacing those function bodies; screens use `useBikes` / `useBike` / `useCatalog` (TanStack Query).
- **Search and filters** (`features/bikes/search.ts`, pure): word-start matching on model, brand, category and location. Filters: category, brands, models, engine band, min/max price, rental period (hour/day/month, which drives price filtering, sorting and the price shown on cards), area and availability. Sorts: best match, price low/high, highest rated, recently added, popularity. `filter-chips.ts` builds the removable active-filter chips. Home and Explore sections are selectors over the same data.
- **Simplicity rule (owner feedback, 2026-11-30):** each screen has one job, with no duplicated sections across screens.
  - **Home** = header, short hero ("Explore bikes"), categories, featured bikes, a slim owner banner and three "Why BairHo" points. No search on Home.
  - **Explore** = search, filter button, category tabs, active chips, then one list with count and sort.
  - **Bike detail** = a merged "Bike details" list (key rows plus "Show all"), with rules and safety folded into an Accordion.
- **Explore** (M5): search, category tabs, results list with count and sort, filter bottom sheet (draft state, live "Show N bikes", price-range validation), removable chips and Clear filters.
- Categories follow the owner's brief: Sports, Naked / Street, Adventure / Touring, with their model lists.
- **Sample photos and specs** (`mock-data/catalog.ts`):
  - Photos are freely licensed images from Wikimedia Commons (CC BY-SA 4.0). The bike page shows the credit the licence requires (author, licence, link to the source). Only real photos of the right model were used, with no identifiable people. 9 models have no suitable free photo and keep the placeholder.
  - Specs were researched 2026-11-30 from manufacturer and Bangladesh listing sites, and each model cites its source. Figures are included only where sources roughly agree; anything else shows "—".
  - Never use copyrighted press or dealer photos. Real listings will use owner-uploaded photos.
- **Bike details** (M6, `features/bikes/components/BikeDetailView.tsx`):
  - Swipeable `ImageGallery` with counter and full-screen viewer, and per-photo credit
  - Overview (brand, model, category, engine, year, transmission, odometer if given, condition)
  - Pricing (hour/day/month, refundable deposit, helmets x2 per day)
  - Description, features, specs, owner card (verification, rating, completed rentals)
  - Approximate-location map placeholder (real map in the Maps milestone; exact address only after booking)
  - Draft rental conditions, safety requirements, reviews
  - Actions: wishlist (device-local, `WishlistProvider`), share (system sheet), contact owner (privacy notice: numbers shared after booking), Book Now via `features/booking/navigation.ts` (flip `BOOKING_AVAILABLE` when M7 lands)
- **Booking flow** (M7, frontend preview, `app/booking/*` + `features/booking/*`):
  - **Form:** duration (hour/day/month), pickup and return via a custom `CalendarPicker` + `TimeSlotPicker` (07:00–22:00, 30-minute slots), handover (pickup free / doorstep delivery by BairHo staff + address), helmet sizes for rider and passenger (both required), live price.
  - Then **Review** (Edit / Confirm) and **Success** with a local reference `BH-YYMMDD-XXXX`.
  - The draft lives in memory (`BookingDraftProvider`). Nothing is saved, paid or sent.
  - **Rules** in `packages/shared/src/booking.ts`: `calculateQuote` (rental + helmets per day + delivery + service fee are non-refundable; deposit 50% of the rental charge is refundable) and `validateBooking`:
    - pickup ≥ 1 h from now and ≤ 60 days ahead
    - return after pickup
    - operating hours
    - hourly ≤ 23 h, daily ≤ 29 days, monthly 30 days to 6 months
    - both helmet sizes
    - delivery address
    - `generateBookingReference`
  - Renter service fee ৳500 flat per booking, delivery ৳150 and handover hours 7 AM–10 PM are owner decisions. Only the helmet fee (৳50/day) is still a sample.
- **Helmets, verification and safety** (M8, frontend preview):
  - **Helmet selection** (`/booking/helmets`, `features/helmets/*`): BairHo helmet stock (`mock-data/helmets.ts`: Full Face / Modular / Open Face, per-size stock, SAMPLE prices per helmet per day) with drawn illustrations, category filter, size chips (sold-out sizes disabled) and a quantity selector. **Exactly 2 helmets** (rider + passenger) are required (owner decision overrides the brief's "at least one"). The quote uses the sum of the chosen helmets' daily prices (`helmetDailyTotal`).
  - **Booking flow:** form → helmets → review (reminder if not verified) → **safety agreement** (`/booking/agreement`, 8 rules including the 80 km/h limit, acceptance checkbox required) → success with an "agreement accepted" confirmation.
  - **Identity verification** (`/verification`, `/verification/[step]`, `/verification/preview`, `features/verification/*`):
    - NID front/back, licence front/back and a selfie, via camera or gallery (`expo-image-picker`), with document preview (retake/replace/remove).
    - Status runs draft → pending → verified / rejected (`model.ts` reducer), saved on the device only.
    - Photos are **never uploaded** and the screens say so. Review results are simulated by development-only buttons.
    - The real flow (private Supabase storage + admin review) is still to come.
- **Renter dashboard and profile** (M9, frontend preview):
  - **My bookings** (Bookings tab, `features/my-bookings/*`): Upcoming / Active / Completed / Cancelled tabs. Status follows the dates (`model.ts`: before pickup → upcoming, during → active, after → completed; cancelled wins).
  - `BookingsProvider` saves bookings made in the app, cancellations and reviews on the device, **per account** (`bairho.bookings.v1.<userId>`, `guest` when signed out). Sample bookings (`mock-data/bookings.ts`, dates relative to now, read only via `my-bookings/api.ts`) are merged in and labelled "Sample".
  - Accepting the safety agreement now saves the booking; the success screen opens it.
  - **Booking details** (`/my-bookings/[id]`): reference, dates, handover, helmets, agreement time, full price breakdown, rental terms, **cancel** (upcoming only; the confirmation shows the refund under the cancellation policy) and **write a review** (completed, once).
  - **Profile tab**: header (photo, name, phone, email, verification badge) and grouped menu.
  - **Other screens:** `/wishlist`, `/reviews` and `/reviews/write`, `/notifications`, `/personal-info`, `/settings`, `/help`.
    - Notifications are derived from bookings and verification (`features/notifications/derive.ts`), not invented.
    - Personal information saves name and email to the **real** Supabase profile; the photo is local only (`PreferencesProvider`, `bairho.preferences.v1.<userId>`).
    - Settings: notification preferences (local), "Keep me signed in", language, version.
    - Help: FAQs state decided rules only (including cancellation); no support contact yet.
  - New design-system parts: `MenuGroup`, `MenuRow`, `SwitchRow` (`components/ui/MenuList.tsx`).
- **Become an owner and list a bike** (M10, frontend preview):
  - **List bike tab** (`features/listing/*`): owner landing (benefits, how it works, safety) → **owner registration** (`/list/owner`: individual or rental shop, address; shops add shop name and trade licence; Zod `ownerProfileSchema`) → 10-step form at `/list/[step]` (category, model incl. Other, specs, 6 photos, registration papers, pickup location, pricing with similar-bike range and "you earn" after 30%, availability, review with Edit per section, submit).
  - Validation per step lives in shared `validateListingStep`; Next shows field errors. Photos and papers use camera/gallery with preview (retake / replace / remove) and stay on the phone.
  - Submit needs identity verification submitted (pending or verified) and a declaration. It then shows **Pending admin approval** (`/list/submitted`); the tab becomes **My listings** (`/my-listings/[id]` read-only summary).
  - `OwnerProvider` saves owner details, the draft and submitted listings per account (`bairho.owner.v1.<userId>`). No upload, no real approval; pending listings do not appear in Explore.
  - New design-system part: `PhotoUploadTile`.
- **Owner dashboard "My Garage"** (M11, frontend preview):
  - Once owner details are saved, the List Bike tab becomes **My Garage** (`features/garage/*`) with Overview / Bikes / Requests / Earnings (`SegmentedControl`).
  - **Overview:** bikes listed, active rentals, pending requests, completed rentals, gross rental value, estimated earnings, and requests waiting for an answer.
  - **Bikes:** sample live bikes plus the owner's own pending listings. `/garage/[id]` offers view listing, edit listing (`/garage/edit`), update pricing (`/garage/pricing`), pause/resume and availability (`/garage/availability`, interactive block/unblock calendar; booked days locked).
  - **Requests:** Pending / Accepted / Rejected (incl. expired and renter-cancelled) / Active / Completed. `/garage/request` has Accept and Reject (reason required); Accept is blocked if it overlaps an accepted booking or a blocked day.
  - **Earnings:** gross, refund adjustments, 30% commission, net, and weekly payout history (`weeklyPayouts`).
  - Sample bikes and requests: `mock-data/garage.ts` (read only via `garage/api.ts`), dates relative to now. Owner decisions and bike edits are saved per account (`bairho.garage.v1.<userId>`).
- Sample owners, reviews, deposits and helmet fee (`mock-data/owners.ts`, `mock-data/reviews.ts`) are fictional; the deposit and helmet amounts are placeholders until the owner decides them.
- **Area** selection is a device-local list of areas (`LocationProvider`), not GPS (Maps milestone).

## Admin dashboard (M12, frontend preview with sample data)

- Separate web app in `apps/admin` (Next.js 16 App Router, Tailwind 4, Recharts, `lucide-react`). Run with `npm run admin` (http://localhost:3000).
- **No login and no database yet.** All data comes from `src/mock-data` through one demo store (`lib/store.tsx`, a React reducer). Approvals, edits and deletions last while you click around and reset on refresh; the header says so. Real admin accounts (`admin_users`), permissions and the audit log come with the backend.
- **Design:** dark sidebar (mobile surface colours) with a light content area; brand red and Plus Jakarta Sans from the app. Tokens live in `src/app/globals.css` (`@theme`); components use token classes only. Noto Sans Bengali is loaded only as a fallback so the ৳ sign renders. Status badges always pair colour with a label and icon.
- **Screens:** Overview (8 cards, rental value chart, needs-attention list, latest bookings) · Users / Bike Owners / Renters (one table component with search, filters, pagination; profile page with suspend/reactivate and ID approve/reject) · Motorcycle Listings (Pending / Approved / Rejected; detail page with photo and paper checklist; approve, or reject with a required reason) · Categories (categories + brands) and Bike Models (add/edit/delete in dialogs; deleting something still in use is blocked) · Helmet Management (stock per size, price, offered in app; helmets out = active bookings × 2) · Bookings (filters, detail with timeline, payment and money split) · Payments (rental value, commission, owner earnings, refunds, weekly bKash payouts; charts plus tables) · Reviews (hide/show) · Disputes (open → investigating → resolved with a written decision) · Reports · Settings (read-only rules).
- **Money figures** (`lib/finance.ts`) reuse the shared rules: 30% commission, `refundForCancellation`, `keptRentalOnLateCancel`, `weeklyPayouts`. Money counts when a trip is completed (or a booking is cancelled/rejected/expired); deposits are never counted as revenue. "Revenue" = everything BairHo keeps minus the owner's share (commission + helmet, delivery and service fees).
- Sample bookings are generated with a fixed seed around a fixed demo date (1 Dec 2026, `lib/demo-clock.ts`) so numbers never change between loads, and no bike is double-booked.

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
