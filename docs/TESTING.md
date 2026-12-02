# Testing

Last verified: **2026-12-02**, working tree based on `897b7d2`.

| Layer | Command | Result |
|---|---|---|
| Unit / integration (Vitest) | `npm test` | **266 tests in 27 files, all passing** |
| Types | `npm run typecheck` | **0 errors** |
| Lint | `npm run lint` | **0 errors, 0 warnings** |
| Production build | `npm run build` (re-run if the advisory stops it) | **exit 0** |
| End-to-end (Playwright, live CMS) | `npm run test:e2e` | **14 passed** |
| Live RLS probe (hosted Supabase) | `npm run test:rls` | **14 passed, 1 informational** |

> **Build note.** Next.js 16.4.4 may stop a `next build` after compiling to show
> a security-upgrade advisory (`SecurityFatalError`). Re-running the same
> command continues and exits 0. This is a deliberate framework nudge, not a
> test being skipped. See `docs/FINAL_REPORT.md`.

## Unit tests

Discovery comes from `vitest.config.ts`: `src/**/*.test.{ts,tsx}` and
`supabase/functions/**/*.test.ts`, node environment, mocks restored between
tests, `@` aliased to `./src`.

| Area | Files | What is asserted |
|---|---|---|
| Permission matrix (server) | `src/lib/permissions/can.test.ts` | `can()` least-privilege rules, inactive/missing subjects |
| Safeguarding access matrix | `src/lib/permissions/safeguarding.test.ts` | role/lead/assignment rules |
| Zod schemas | `src/lib/validation/validation.test.ts`, `users.test.ts`, `kids.test.ts`, `finance.test.ts`, `donation-refund-rls.test.ts`, `cms.test.ts` | enquiry/newsletter/programme/impact/category/tag/taxonomy/user/kid/donation/CMS section schemas |
| Rate limiting | `src/lib/security/rate-limit.test.ts`, `distributed-rate-limit.test.ts` | windowed buckets, key derivation, DB-backed RPC path |
| Timing-safe compare | `src/lib/security/timing-safe.test.ts` | constant-time secret comparison |
| Newsletter send logic | `src/lib/supabase/newsletter-send.test.ts` | batching, fail-closed provider gate |
| Formatting | `src/lib/format.test.ts` | currency/date rendering |
| Auth actions | `src/features/auth/actions.test.ts` | sign-in rate limiting |
| Editorial/enquiry/impact/media/navigation helpers | `editorial/helpers.test.ts`, `enquiries/helpers.test.ts`, `impact/helpers.test.ts`, `media/helpers.test.ts`, `navigation/helpers.test.ts` | story types/reading time/JSON-LD builders, enquiry helpers, impact figures, media path/URL helpers, nav link resolution |
| Finance | `src/features/finance/refund-status.ts` via `actions.test.ts` and `admin-queries.test.ts` | partial vs full refund status computation; admin metric queries |
| Newsletter rendering | `src/features/newsletter/email.test.ts`, `whatsapp.test.ts` | email/WhatsApp adapter text rendering |
| Public component | `src/components/public/story-card.test.tsx` | mark-up/accessibility of the story card |
| Edge Function caller | `supabase/functions/_shared/caller.test.ts` | `is_active`/`expires_at` authorization; DB-backed rate limiter + fallback |
| Edge Function donation-pay-intent | `supabase/functions/donation-pay-intent.test.ts` | 401 on bad token; 422 amount mismatch; refusal to overwrite `provider_transaction_id` |

### What is mocked

Every network boundary: Supabase REST/auth endpoints, provider HTTPS calls
(MTN MoMo), `Deno.env`, and Next.js React caches where relevant. The unit suite
proves logic and wiring, not connectivity — by design, so it runs anywhere.

## End-to-end tests (Playwright)

`npm run test:e2e` runs `playwright test` against a production build
(`npm run start -- -p 3100`) and the **real hosted Supabase project**. Supabase
is not mocked.

| Spec | Assertions |
|---|---|
| `e2e/homepage.spec.ts` | one `<header>`, `<footer>`, `<main id="main-content">` and one `<h1>`; title/description match the live `page_translations` row; every enabled, renderable CMS section appears exactly once via `[data-section-key]`; hero heading contains the live CMS title; skip link focuses `#main-content` |
| `e2e/accessibility.spec.ts` | axe WCAG 2.0/2.1 A+AA: no serious or critical violations; no horizontal overflow at 320, 375, 768 and 1280 px; screenshots captured at 375/768/1280 |
| `e2e/admin-auth.spec.ts` | anonymous visits to `/admin`, `/admin/homepage`, `/admin/pages`, `/admin/settings` redirect to `/login?next=…`; the sign-in page renders the form |

`e2e/live-cms.ts` reads `.env.local` and queries the public Supabase REST API
directly, so the expected section list comes from the same CMS the page reads.

## Live RLS probe

`npm run test:rls` runs `scripts/rls-live.mjs` against the hosted project. It
creates one temporary, clearly-labelled auth user, probes anonymous and
authenticated access through PostgREST, then deletes that user. It never
mutates existing content.

Verified results:

- anonymous reads the published home page but not draft pages;
- anonymous cannot insert `page_sections` or read `profiles`;
- a non-staff authenticated user reads only their own profile, cannot read
  drafts, cannot insert `page_sections`, cannot read `audit_events`, and cannot
  grant themselves a role;
- the service-role key works for the Auth admin API.

Informational: the service-role key currently gets HTTP 401 from PostgREST
because `202611120002_service_role_grants.sql` has not been applied to the
hosted project. This is fail-closed and does not affect the app, which uses the
anon/user clients.

## What is not covered (honest list)

- **Admin CRUD persistence is not e2e-tested.** No admin credentials are
  available in this environment; the temporary RLS user has no staff role.
  Admin writes are covered by unit-level validation plus RLS probes, not by a
  browser save-and-reload.
- **Applying the three new migrations** (`202611120001_page_revisions.sql`,
  `202611120002_service_role_grants.sql`, `202611120003_seed_homepage.sql`) is
  blocked: the configured `SUPABASE_DB_PASSWORD` is rejected by the pooler
  (`28P01`), Docker is unavailable, and no Supabase Management API token is
  present. The live homepage therefore still has legacy prototype sections.
- **Media uploads** need the `public-media` storage bucket, which the hosted
  project does not currently have.
- **Lighthouse** was not run (no Lighthouse tool installed); axe plus
  viewport/overflow checks stand in for automated accessibility evidence.
- Visual comparison is screenshot capture at 375/768/1280, not pixel-diffing
  against `docs/reference/3.html`.
