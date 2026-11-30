-- =============================================================================
-- M2 (auth UI): optional contact email on profiles.
-- Sign-in stays phone-OTP only; this email is for receipts/notifications later.
-- Users may set or change it on their own profile (RLS update policy already
-- limits rows to the owner; the column grant below allows the column).
-- =============================================================================

alter table public.profiles
  add column email text
  check (
    email is null
    or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
  );

comment on column public.profiles.email is
  'Optional contact email (not used for sign-in). Lower-cased by the app.';

grant update (email) on public.profiles to authenticated;
