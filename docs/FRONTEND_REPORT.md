# BairHo frontend report (M13, 1 Dec 2026)

Final quality review of the mobile app (`apps/mobile`) and the admin dashboard (`apps/admin`).
Both are frontend prototypes: real phone sign-in (Supabase), everything else uses sample data
or is saved on the device / in the browser tab. No other backend is connected yet.

## 1. How to run

### Mobile app (Expo)

```bash
npm install            # once, from the repo root
npm run mobile         # starts Expo; scan the QR code with Expo Go (Android) or Camera (iOS)
```

- Phone and computer must be on the same Wi-Fi.
- Development sign-in: number `01700000001`, code `123456` (test number, no SMS; remove before launch).
- Optional web preview: `cd apps/mobile && npx expo start --web`, then open the printed link.
  The app is built for phones; the web preview is for quick checks only.

### Admin dashboard (Next.js)

```bash
npm run admin          # then open http://localhost:3000
```

- No login yet. Changes (approvals, edits) reset when you refresh the page.
- Only one admin dev server can run at a time. Stop it (Ctrl+C in its terminal) before running
  `next build`, because a build replaces files the running dev server is using.

## 2. Screen inventory

### Mobile app: 44 routes

| Area | Screens |
|---|---|
| First run | Splash (animated), Onboarding (3 slides) |
| Sign-in (phone OTP) | Welcome, Log in, Create account, Enter code, Verified, Complete profile |
| Tabs | Home, Explore, My bookings, List bike / My Garage, Profile |
| Bikes | Bike details (gallery, pricing, owner, location, rules, reviews) |
| Booking | Booking form, Helmet selection, Review, Safety agreement, Success |
| Renter account | Booking details, Wishlist, Notifications, My reviews, Write review, Personal information, ID verification (overview, 3 steps, photo preview), Settings, Help and support |
| Owner | Owner details, Listing form (10 steps), Listing submitted, My listing (pending), Garage bike, Edit listing, Update pricing, Availability calendar, Booking request |
| Other | Page not found, Design showcase (development builds only) |

### Admin dashboard: 17 pages

Overview · Users · Bike Owners · Renters · User profile · Motorcycle Listings (Pending / Approved /
Rejected) · Listing details · Categories (+ Brands) · Bike Models · Helmet Management · Bookings ·
Booking details · Payments · Reviews · Disputes · Reports · Settings.

## 3. Navigation map

### Mobile

```
App start
├─ first launch ─────────► Onboarding ─► Welcome ─► Log in / Create account ─► Enter code ─► Verified
├─ signed in, no name ───► Complete profile
└─ main app (signed in or guest)
   ├─ Home ────────► Explore · Bike details · Notifications · Profile · List bike
   ├─ Explore ─────► Bike details ─► Booking form ─► Helmets
   │                                   └─► Review ─► Safety agreement ─► Success ─► Booking details
   ├─ My bookings ─► Booking details ─► Write review · Bike details
   ├─ List bike ───► Owner details ─► Listing steps 1–10 ─► Submitted
   │   (owner) My Garage ─► Garage bike ─► Edit / Pricing / Availability
   │                     ─► Booking request (accept / reject)   ─► My listing (pending)
   └─ Profile ─────► My bookings · Wishlist · My reviews · Notifications · Personal information
                     · ID verification ─► steps ─► photo preview · Settings · Help and support
```

Guests can browse Home, Explore and bike details. Booking, bookings, listing and profile screens
show a "Sign in" prompt instead.

### Admin

Sidebar: Overview · People (Users, Bike Owners, Renters) · Fleet (Motorcycle Listings, Categories,
Bike Models, Helmet Management) · Operations (Bookings, Payments, Reviews, Disputes) · Insights
(Reports, Settings). Lists open detail pages (user, listing, booking); every detail page has a back link.

## 4. What M13 changed

| Area | Change |
|---|---|
| UI states | Shared `LoadingScreen`, `ErrorState` / `ErrorScreen` and `combineQueries` (`src/lib/query-state.ts`). Added to 15 screens that used to assume data was always there: Wishlist, My bookings, booking details, booking form / helmets / review / agreement / success, Notifications, My reviews, Write review, listing steps, My listing, My Garage tab, garage pricing and request. A failed load now says "Couldn't load… Try again" instead of "not found" or a blank screen. |
| Performance | Explore results use a virtualised list (only cards near the screen are drawn). React Compiler already handles memoisation; images use `expo-image` with memory/disk cache and fade-in. |
| Runtime errors | The web preview crashed at start-up (server rendering touched browser storage, then NativeWind's dark-mode check threw). Fixed: web output `single`, browser storage on web only (phones keep encrypted storage), `darkMode: 'class'` (the app is always dark). Removed a nested heading in the logo. |
| Layout | Bike details price rows: the helmet price overlapped its description; fixed. Profile row renamed "ID verification" so it fits on small phones. Admin tables hide secondary columns below 1024 px, so tablets show the Approve/Reject buttons. |
| Consistency | Admin sample prices now match the app's bikes. Admin sidebar highlights Bike Owners / Renters on a profile page. Commission fallbacks use the shared `COMMISSION_RATE`. |
| Cleanup | Deleted the unused `MyListings.tsx` (replaced by My Garage in M11). |

## 5. Testing report

| Check | Result |
|---|---|
| TypeScript (`npm run typecheck`, all workspaces, plus unused-code scan) | Pass, 0 errors |
| ESLint (`npm run lint`) | Pass, 0 problems |
| Mobile unit/screen tests (Jest + RNTL) | 268 passed (25 suites) |
| Admin tests (Vitest) | 26 passed (5 files) |
| Expo Doctor | 20/20 checks passed |
| Admin production build | Pass (17 routes) |
| Route check | Every `router.push` / link target exists |
| Design rules scan | No hard-coded hex colours, no text-style classes on `AppText`, Lucide icons only, no Pressable layout styles |
| Visual check, mobile (web preview, Chrome phone emulation) | 360, 393 and 412 px wide: Home, Explore, bike details, booking form, My bookings, Wishlist, Notifications, Profile, Personal information, My reviews, Settings, Help, ID verification, owner details, listing step 1, My Garage (overview, requests, earnings), 404 |
| Visual check, admin | 390, 768, 1280 and 1440 px: Overview, listings, listing details, users, profile, bookings, booking details, payments, helmets, reports |

Not testable here: camera/gallery pickers, native share sheet, haptics and Android back gesture.
These need a real phone (Expo Go). Recommended quick manual pass before the backend work.

## 6. Remaining issues and open decisions

**Needs the backend (planned)**
- Bookings, listings, owner decisions, verification, reviews and wishlist are saved on the phone only;
  admin changes reset on refresh. No payments, uploads, push notifications or admin login yet.
- Admin weekly payouts are grouped by the computer's local time; the real server must use Dhaka time.

**Needs the owner**
- Real motorcycle photos (9 of the 17 sample models have none) and a BairHo app icon (Expo default today).
- Real helmet prices, support phone/email for Help, late-return / fuel / damage policies.
- Renter side still shows "Upcoming" instead of "Waiting for owner" while an owner decides.

**Before launch**
- Remove the test phone number and Twilio placeholders; add a Bangladeshi SMS gateway.

**Minor / web preview only**
- In the web preview, switches show a green knob (React Native Web default); phones show white.
- Sample card images are 1280 px Wikimedia files; real listings should be served at card size.
- Jest prints "A worker process has failed to exit gracefully" after the mobile tests (tests still pass).
