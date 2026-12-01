# Admin sample data (development only)

Everything in this folder is **invented** for the M12 admin preview. Names, phone
numbers and registration numbers are fictional and do not belong to real people.
Bikes, owners and areas match `apps/mobile/src/mock-data` so both apps tell the
same story. Money figures are calculated with the real rules in `@bairho/shared`.

Only `src/lib/store.tsx` may import from here. When the backend is built, the store
is switched to Supabase queries and this folder is deleted.
