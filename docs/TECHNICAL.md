# Technical specification

## Stack
| Layer | Choice |
| --- | --- |
| App | Next.js (App Router), React, TypeScript strict |
| Styling | Tailwind CSS with accessible headless components |
| Database | Supabase Postgres with PostGIS, pg_cron, pg_net |
| Auth and files | Supabase Auth and Storage |
| Validation | Zod, shared by client and server |
| Email | Resend, React Email templates |
| Images | sharp on the server |
| Tests | Vitest, pgTAP (`supabase test db`), Playwright with axe |
| Tooling | pnpm, ESLint, Prettier, GitHub Actions |

Local development needs Node LTS, pnpm, Docker and the Supabase CLI.

## Structure
```
src/app/            routes
src/components/     shared UI
src/features/       listings, matching, organisations, handovers, admin
src/lib/            supabase clients, email, geo, config, validation
supabase/migrations/
supabase/tests/
supabase/seed.sql
scripts/            register import
e2e/
docs/
```

## Principles
- State changes happen only through Postgres functions. Clients cannot update status columns.
- Row level security on every table. The secret key is used only on the server and never in client bundles.
- Server actions validate input with Zod and check the session before calling the database.
- All times stored as `timestamptz` in UTC; shown in Europe/Dublin or Europe/London.
- All limits and windows live in an `app_settings` table.

## Environment variables
```
NEXT_PUBLIC_APP_NAME=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
RESEND_API_KEY=
EMAIL_FROM=
JOB_SECRET=
```
Validate at startup. Keep `.env.example` current.

## Schema
All tables have `id uuid primary key default gen_random_uuid()` and `created_at`, unless a key is stated. Add `updated_at` where rows change.

| Table | Columns |
| --- | --- |
| profiles | id (auth user), display_name, role (member, admin), adult_confirmed_at, suspended_at, deleted_at, notification_prefs jsonb |
| organisations | slug unique, name, register (ie, ew, sc, ni, none), charity_number, website, description, area_name, location geography(point), max_distance_m, status, is_placeholder, verified_at, reverify_due_at |
| organisation_members | organisation_id, user_id, role (owner, member); unique pair |
| organisation_private | organisation_id key, address, applicant_role, admin_notes |
| verification_codes | organisation_id, contact, contact_source, code_hash, expires_at, attempts, used_at |
| register_entries | register, charity_number, name, status, address, website, imported_at; unique (register, charity_number) |
| categories | slug key, name, sort |
| wishlist_items | organisation_id, category, title, description, min_condition, quantity_needed, quantity_received, expires_at, active |
| listings | donor_id, title, description, category, condition, size, perishable, handover_options, area_name, location geography(point) approximate, status, direct_org_id, offer_expires_at, hold_ends_at, public_at, expires_at |
| listing_private | listing_id key, exact_location, address |
| listing_photos | listing_id, storage_path, alt_text, position |
| matches | listing_id, organisation_id, wishlist_item_id, status (notified, claimed, declined, expired, lapsed), distance_m; unique (listing_id, organisation_id) |
| requests | listing_id, user_id, message, status; unique pair |
| handovers | listing_id, organisation_id or recipient_id (exactly one), status (agreeing, arranged, completed, cancelled), method, scheduled_at, agree_by, proposed_by, address_shared_at, cancel_reason |
| messages | handover_id, sender_id, body |
| notifications | user_id, type, payload jsonb, read_at |
| email_outbox | to_address, template, payload, dedupe_key unique, send_after, sent_at, attempts, last_error |
| reports | reporter_id, target_type, target_id, reason, status, resolution |
| blocks | blocker_id, blocked_id |
| audit_log | actor_id, action, target_type, target_id, detail jsonb |
| app_settings | key, value jsonb |

Rules:
- `condition` is an enum declared in this order: `fair, good, like_new, new`, so `>=` works.
- Partial unique index: one handover per listing where status is `agreeing` or `arranged`.
- GiST indexes on location columns; indexes on status and every timer column.

## Access
| Data | Read | Write |
| --- | --- | --- |
| listings `public` | everyone | donor edits text fields |
| listings `offered` | donor, target organisation, admin | functions only |
| listings `held` | donor, notified organisations, admin | functions only |
| listings `reserved`, `completed` | donor, recipient, admin | functions only |
| listing_private | donor; recipient after `address_shared_at` | donor |
| verified organisations, active wishlists | everyone | organisation members (wishlist, profile text) |
| organisation_private, verification_codes, register_entries | admin (codes: server only) | admin or server |
| messages, handovers | participants, admin | participants |
| notifications | owner | owner marks read |
| reports, audit_log | admin | insert through server |

Suspended users cannot write. Blocked users cannot request or message each other. Test each row of this table, including denial.

## Database functions
`security definer`, fixed `search_path`, check `auth.uid()` inside, revoke default execute.

`publish_listing`, `respond_offer`, `claim_listing`, `decline_match`, `request_listing`, `accept_request`, `propose_handover`, `confirm_handover`, `share_address`, `complete_handover`, `cancel_handover`, `withdraw_listing`, `renew_listing`, `run_timers`

### Matching (inside publish_listing)
```sql
select distinct on (o.id) o.id, w.id, st_distance(o.location, l.location) as distance_m
from listings l
join wishlist_items w on w.category = l.category
  and w.active and (w.expires_at is null or w.expires_at > now())
  and w.quantity_received < w.quantity_needed
  and l.condition >= w.min_condition
join organisations o on o.id = w.organisation_id
  and o.status = 'verified'
  and st_dwithin(o.location, l.location, o.max_distance_m)
where l.id = p_listing_id
order by o.id, w.created_at;
```
Then take the nearest N by distance.

### claim_listing
1. `select ... from listings where id = $1 for update`
2. Require status `held`, `hold_ends_at > now()`, caller belongs to a verified organisation with a `notified` match, and the claim limit not reached.
3. Set the match `claimed`, others `expired`, listing `reserved`, create the handover with `agree_by`, queue notifications.
4. One transaction. A losing caller gets a clear "already claimed" error.

Test with two concurrent connections.

### run_timers
Scheduled by pg_cron every minute. Handles expired offers, holds, agreement windows, public listings and codes. Uses `for update skip locked`, is safe to run twice, and never relies on a user visiting a page. Claim functions must also check timestamps, so a late job cannot allow a late claim.

## Email
- Functions write to `email_outbox` in the same transaction as the state change.
- pg_cron with pg_net calls `POST /api/jobs/send-email` every minute with `JOB_SECRET` (stored in Supabase Vault).
- The route locks a batch, sends through Resend, records success or failure, retries with backoff, maximum 5.
- Respect the daily cap: send priority claim mail first, digest low priority mail.
- Never put addresses or message contents in email.

## Location
- `lib/geo` exposes `resolveUkPostcode` (postcodes.io) and `listAreas` (seeded Irish areas), behind one interface so providers can change.
- Check Northern Ireland postcode coverage and licence terms during M1; fall back to the area list if unsuitable.
- Round stored public coordinates to about 1 km. Exact values go only in `listing_private`.
- Radius search is a `st_dwithin` function with keyset pagination.
- Do not use public Nominatim for autocomplete.

## Photos
- Accept JPEG, PNG, WebP, up to 8 MB each, 5 per listing. Verify type by content.
- Server re-encodes to WebP at 1600 px and 400 px, which strips EXIF including GPS. Reject HEIC with a helpful message.
- Originals are never stored. Held item photos live in a private bucket served by short lived signed URLs.

## Security and privacy
- Rate limit sign in, codes, posting, requests, messages and reports (database counters).
- Hash verification codes; compare on the server; lock after 5 attempts.
- Content Security Policy and standard security headers. Escape all user text.
- Account deletion removes personal data and anonymises history. Provide JSON export.
- Retention: delete messages 12 months after handover closes.
- Log admin actions to `audit_log`. Never log tokens, codes or addresses.
- Draft privacy notice and terms as clearly marked drafts. The owner must have them reviewed for GDPR, UK data protection and UK Online Safety Act duties before public launch.

## Register import
`scripts/import-register.ts --register ie --file <path>` upserts into `register_entries`. Inspect the real file headers before mapping. Downloaded files are never committed.
- Ireland: https://data.gov.ie/dataset/register-of-charities-in-ireland
- England and Wales: https://register-of-charities.charitycommission.gov.uk/documentation-on-the-api
- Scotland (no direct marketing use): https://www.oscr.org.uk/about-charities/search-the-register/download-the-scottish-charity-register/
- Northern Ireland: https://www.charitycommissionni.org.uk
Check licence and attribution terms for each and show attribution where required.
