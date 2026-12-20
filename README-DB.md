# PawPal - Database setup (Supabase)

1. Create a project at supabase.com.
2. Create the required tables and restrictive Row Level Security policies in your own Supabase project before enabling database integration. No SQL setup script is included in this public source package.
3. Optional: configure your own Supabase Project URL and publishable/anon key in `db.js`. Do not commit private or service-role keys.
4. Open with Live Server. Trigger an error (e.g. short password) and check Table Editor -> `interaction_logs`.

What is stored
- `interaction_logs`: every friction event (error, hesitation, frustrated, pet_saved, contrast_toggle, ...) with session id, screen and details. Passwords/emails are never logged.
- `pets`: pets added in Add Pet, linked to the browser (device_id) and reloaded on login/guest.

Note: course prototype - use fake data only. Do not use open public policies with real user data. Configure Row Level Security so users can access only their own records. Future work: Supabase Auth + per-user Row Level Security.
