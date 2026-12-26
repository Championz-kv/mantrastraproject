# Hostel Portal · Base project 0.1

Start here in VS Code. This is a Phase 1 foundation and a browser-based walkthrough. Use fictional data only. The signed QR and presence functions live in PostgreSQL. The visible preview uses a separate demo QR, sample residents and local storage. Connecting Supabase checks the schema version only. There is no login, production QR display, camera capture, cross-device register or account provisioning yet.

## 1. Run on Windows

Install Node.js 24 LTS with npm. Extract the ZIP completely. Open the folder containing package.json in VS Code. Choose Terminal → New Terminal and use Command Prompt if PowerShell blocks npm scripts.

~~~sh
node -v
npm ci
npm test
npm run dev
~~~

Open the Local URL Vite prints, usually http://localhost:5173. No Python, SQLite file, Docker or credentials are required for this walkthrough. Stop with Ctrl+C.

1. Aarav starts outside. Simulate check-in. Verify Inside, one extra IN row and a 60-second cooldown. Refresh and check that the state remains.
2. Switch to Meera and simulate check-out. Return to Aarav after 60 seconds and check out with the same daily code.
3. Filter the register and export the visible rows. Print the demo QR. Reset demo restores five fictional movements.
4. To try a phone on trusted home Wi-Fi use npm run dev -- --host 0.0.0.0 and open the printed Network URL on the laptop too. A QR generated at localhost points to the phone itself. Scan with the phone camera to open the dated demo, then simulate the action. Each browser stores its own data. Alternatively use a Vercel preview over HTTPS.
5. Try /#/scan/2000-01-01 after your site origin. The expired link should disable scanning. The browser clock drives only the simulation.

## 2. Create the development database

In Supabase create a fresh project called hostel-portal-dev in Mumbai (ap-south-1). Save the database password privately. Use the standard PostgreSQL setup with Data API enabled for public. Leave private outside the exposed schemas. The migrations assume Supabase Auth and pgcrypto in extensions. Avoid existing databases, shared production projects or a custom pgcrypto location.

**Recommended CLI path** (included as a dev dependency, no global install). In the project folder run these one at a time. Replace YOUR_PROJECT_REF with the project reference from project settings, not the full URL. Sign in and enter the DB password if prompted.

~~~sh
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push --dry-run
npx supabase db push --include-seed
~~~

Confirm the preview lists the two migrations in this project and the link is to development. The first creates tables, grants, roles, policies and triggers. The second adds gate functions and retry receipts. The seed adds Cedar House and Maple House with one room and gate each. No scheduled task is necessary. There are no default staff passwords.

**SQL Editor alternative** if CLI access is unavailable. On a clean project run each file's full contents separately in this exact order. Skip the CLI push if you use this path.

1. supabase/migrations/20261226000100_foundation.sql
2. supabase/migrations/20261226000200_daily_gate.sql
3. supabase/seed.sql

Do not repeat migrations. Manual SQL execution skips CLI migration tracking. Before a future push, compare the applied SQL with the two source files, then mark only matching versions applied with the linked CLI's migration repair command. Prefer the CLI from day one.

## 3. Verify in Supabase

Open SQL Editor in the development project. Run all of tests/verify.sql together as postgres. Expect a PASS row. It creates temporary test identities inside a transaction, simulates JWT claims, tests access as anon and authenticated, then rolls back. ID sequences can advance. No real accounts are invited. If any statement fails, roll back the open transaction and inspect the error before continuing. The tests expect the seed buildings and unmodified gates.

In Table Editor expect ten public tables. The private scan_receipts table tracks consumed request IDs including cooldown results. No client has access to gate_secrets. A public version call returns 0.1.0 without reading personal information.

## 4. Connect the browser for the schema check

In the project root copy .env.example to .env.local. Use the Project URL and publishable key from the Supabase Connect dialog or API settings. Replace both example values.

~~~dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
~~~

Restart npm run dev. The header should show Database ready. This checks portal_version only. Run the SQL tests to verify policies. If the header shows Check migration, verify the URL, key, Data API and both migrations. Never put a secret key, service role key, DB password, SMTP password or access token in Vite variables. Do not commit .env.local.

## 5. Development and previews

- npm test checks TypeScript and demo date/state behaviour. npm run build generates dist. npm run preview serves the compiled preview.
- Commit package-lock.json and supabase/migrations to a private Git repository. Add new migrations for later changes. After applying changes, npm run types refreshes src/lib/database.types.ts from the linked project. Verify the output before committing.
- Optional Vercel preview: import the repository, select the folder containing package.json, framework Vite, Node 24, build npm run build, output dist. Supply only the two VITE_ values for Preview using the development project. Redeploy after environment changes. Do not use this demo for attendance.
- Local Supabase is optional. With Docker Desktop running use npx supabase start and local SQL Editor. Do not run a reset against a linked project.

## Database contract and defaults

- Each gate receives an independent server secret. A warden with an active assignment and aal2, or a chief warden with aal2, calls issue_gate_token(gate). It returns token, gate and expires_at. Printed mode derives today's signed value on demand. Reprint at midnight IST. Rotating mode uses 30-second windows. A saved daily image works until midnight. Neither mode proves physical presence.
- record_scan(gate_token, client_event_id) uses the authenticated active student's identity. Generate one UUID per intentional scan and reuse it on network retries. The function locks the student, validates the gate and token, and commits presence and history together. The same request returns its original receipt. A distinct request within 60 seconds returns cooldown. An expired token cannot create a movement. Delayed rotating scans currently fail closed. A review queue is needed before enabling offline use.
- Require a confirmed initial presence and birth date on activation. Presence persists overnight. Curfew defaults to 21:30 with a provisional 05:00 IST end to the overnight late window. Confirm with the college. Student code year uses creation year in IST, with a global sequence and 99,999 student code capacity. Plan expansion before that limit.
- src/app/modules.ts lists preview routes, cards and future role metadata. Authorization lives in RLS and restricted RPCs. All client table writes are denied. Later staff and student edits need scoped server operations. Generate no privileged accounts from browser data.

## Checkpoint

Next is authentication, developer bootstrap for the first chief warden, staff TOTP, role routing and the full module shell. Student accounts, approvals, signed QR integration, review, live register, corrections, PWA and production deployment follow the remaining specification phases. Preserve the legacy phone-camera entry point. Opening a link alone should never mutate attendance. No legacy credentials or SQLite records are bundled.

References: [Supabase migrations](https://supabase.com/docs/guides/deployment/database-migrations), [CLI](https://supabase.com/docs/guides/local-development/cli/getting-started), [Vercel environments](https://vercel.com/docs/deployments/environments).
