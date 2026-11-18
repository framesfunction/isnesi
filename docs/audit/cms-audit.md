# ISNESI CMS Audit — Phase 0 Baseline

**Date:** 2026-11-18
**Repo:** `C:\Users\VENTIZ\apps\ISNESI`
**Branch/HEAD:** `0e18756 feat: production-ready Centers module...` (working tree has uncommitted changes from a prior, incomplete pass)
**Rule applied:** No claim is treated as evidence unless backed by command output, a passing test, or direct observation. Claims in README/STATUS.md/CHANGELOG.md were re-verified; several are overstated.

---

## 1. Stack inventory

| Area | Finding | Evidence |
|---|---|---|
| Framework | Next.js 16.4.4, App Router, React 19.3.0 | `package.json`, `next.config.ts` |
| Styling | Tailwind CSS v4 (via `@tailwindcss/turbopack`), CSS custom properties in `src/app/globals.css` | `package.json`, `globals.css` |
| UI components | `src/components/ui` (shadcn-like), `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority` | `package.json` |
| Forms | `react-hook-form` + `@hookform/resolvers` (zod) | `package.json` |
| Backend / BaaS | Supabase (`@supabase/supabase-js` ^2.118.0, `@supabase/ssr` ^0.12.7), hosted project `isnesi` (`xighamezhkimtjtvpgf`) | `package.json`, `.env.local`, `supabase/.temp/linked-project.json` |
| DB client | Server session client (`src/lib/supabase/server.ts`), stateless anon public client (`src/lib/supabase/public.ts`), service-role admin client (`src/lib/supabase/admin.ts`) | direct read |
| Migrations | 16 versioned SQL migrations in `supabase/migrations/`; remote DB reported `upToDate` | `npm run db:push -- --dry-run` |
| Tests | Vitest 5.1.0, 258 tests / 26 files, all passing; **no Playwright**, no E2E, no live-RLS suite | `npm test`, lockfile shows `@playwright/test` declared but **not installed** |
| Lint / typecheck / build | `tsc --noEmit`: 0 errors; `eslint`: 5 errors / 25 warnings (lint exits 1); `next build`: PASS | command output (see §6) |
| Local Supabase CLI | `supabase` v3 shim in `scripts/supabase.mjs`; **Docker/Podman not installed** → `supabase start` cannot run locally | `npx supabase status` error output |

---

## 2. Routes inventory

**Public (`src/app/(public)/`):** about, centers, contact, donate, donations, get-involved, impact, kids-corner, partners, programmes, stories, `[slug]`, plus sub-routes.

**Admin (`src/app/admin/`):** accessibility, audit, centers, donations, enquiries, help, impact-metrics, intelligence, kids-corner, media, navigation, newsletter, pages, partners, programmes, safeguarding, settings, stories, taxonomies, users, plus `[module]` catch-all and entity detail routes.

**Auth:** `(auth)/login`, `auth/callback`.

**API:** `api/cron/publish-scheduled`, `api/health`.

Notably: there is **no `src/middleware.ts`** — `/admin` is protected only by per-page server guards (`requireAdmin`), not at the edge.

---

## 3. Database schema & RLS (read-only inspection via REST against the live hosted project)

Direct `pg` introspection is **blocked**: the `SUPABASE_DB_PASSWORD` in `.env.local` fails authentication (`28P01 password authentication failed`) against every pooler region/port probed, and no Supabase management access token exists. All schema/RLS findings below come from reading the 16 migration files and from REST probes with the anon and service-role keys.

### Tables (public schema)
`audit_events, categories, category_translations, center_media, center_translations, centers, content_approvals, content_categories, content_items, content_relationships, content_revisions, content_tags, content_translations, donation_campaigns, donation_campaign_translations, donation_refunds, donations, enquiry_assignments, enquiry_messages, enquiry_notes, finance_reconciliations, general_enquiries, impact_metrics, kids_resources, kids_resource_translations, media_assets, media_usage, navigation_menus, navigation_items, newsletter_campaigns, newsletter_consents, newsletter_events, newsletter_segment_members, newsletter_segments, newsletter_subscribers, notification_delivery_attempts, notification_templates, notifications, page_sections, page_translations, pages, partner_translations, partners, payment_events, permissions, profiles, programme_translations, programmes, role_permissions, roles, site_settings, tag_translations, tags, user_roles` + `safeguarding.*` (private schema).

### RLS & grants — key findings (verified by migration source + REST probe)

| Question | Finding | Evidence |
|---|---|---|
| Can an **anonymous** user read draft content? | **No — correctly blocked.** `public_published_pages` uses `using(status='published')`; `public_page_sections` requires `is_enabled AND published page`. REST probe: anon `status=eq.draft` → `[]`; anon all pages → only 16 `published` rows. | Migration `202611030002`, REST probe |
| Can anon read profiles / roles / user_roles? | **No.** `401 42501 permission denied` for `profiles`, `roles`, `user_roles`, `permissions` (revoked from anon/authenticated, RLS on, no public policy). | Migration `202611030001`, REST probe |
| Can an **editor** do admin-only actions? | RLS admin policies keyed on `app_private.has_permission('pages.manage')` etc. Server actions call `assertPermission(...)`. Enforced in app code; RLS is the backstop. Not yet exercised live. | `src/features/pages/actions.ts`, migration policies |
| Can a **non-admin reach /admin** or call its server actions? | Page-level guards exist (`requireAdmin` → `canAccessAdmin` → `admin.access` permission). **But no middleware**, so the first enforcement is inside each page render. Server actions re-check via `assertPermission`. | `src/lib/auth/guards.ts`, `actions.ts`; **no `src/middleware.ts`** |
| `service_role` privileges | **CRITICAL DEFECT:** `service_role` has **no grants on any table** — `403 42501 permission denied` on every public table probed. Any server code using `createAdminClient()` (cron publishing, service jobs) will fail. | Migration grants omit `service_role`; REST probe with `SUPABASE_SERVICE_ROLE_KEY` |
| Storage buckets | Two buckets exist: `private-documents` (private, 20 MB, pdf/jpg/png), `safeguarding-private` (private, 10 MB). **No `public-media` bucket**, yet `media_assets.bucket_id` defaults to `'public-media'` and image delivery assumes public storage. | REST `/storage/v1/bucket` (service-role) |
| Media RLS | `public_media_metadata` lets anon read media with `rights_status in ('owned','licensed','permission_recorded')`; admin write via `cms_admin_media` (`media.manage` permission). | Migration `202611030002` |
| Revisions | `content_revisions` exists for `content_items` only (auto snapshot trigger). **No page revisions.** | Migration `202611030002` |

---

## 4. Feature classification (evidence-based)

| Feature | Status | Evidence |
|---|---|---|
| Next.js scaffolding, strict TS, Tailwind v4 | VERIFIED | `typecheck` 0 errors; build PASS |
| 258 Vitest unit tests | VERIFIED | `npm test`: 26 files, 258 passed |
| Lint clean | BROKEN | `eslint` exits 1: 5 errors (incl. 3 `@next/next/no-html-link-for-pages` in `home-page-sections.tsx`, 1 `no-explicit-any` in `center-media-adder.tsx`) + 25 warnings |
| Build | VERIFIED | `next build` PASS (all static + dynamic routes listed) |
| Public pages fetch published CMS content | PARTIAL | `getPublicPage("home")` exists but the homepage renders `DefaultHomeContent` (hardcoded, not the reference design); sections flow is generic blocks, not reference 3.html |
| Auth (sign-in/out/callback/session) | PARTIAL | Implemented in code (`/login`, `/auth/callback`, `createClient` session client) but **never exercised against a real Supabase Auth instance** (STATUS.md admits this). No middleware. |
| RBAC / permissions | PARTIAL | `can()`, `canAccessAdmin()`, `assertPermission()` unit-tested (9 tests). DB function `app_private.has_permission` exists. RLS policies exist. Not exercised live (service_role broken; no local Docker Supabase). |
| Admin shell + permission-filtered nav | PARTIAL | Navigation declared in code; sidebar tests exist; no live admin session test. |
| Pages / sections CMS | PARTIAL | Tables + RLS + server actions exist; `pages` table has 16 published rows incl. `home`; `page_sections` has seeded rows. But admin page CRUD is untested and section configs don't match the reference design. |
| Media library | PARTIAL | `media_assets`/`media_usage` tables + RLS + zod schemas + helpers tested (10 tests). **No `public-media` bucket** (defect). Upload path not exercised live. |
| Homepage per reference 3.html | MISSING | Reference `docs/reference/3.html` (hero, stats, about, programs, impact-use, kids, stories, news, getin, donate, partners, newsletter, contact, footer, nav) is **not implemented**. Current homepage is a different, custom design. |
| Site-wide settings (nav/footer/contact/social/SEO) | PARTIAL | `site_settings` table exists (`key`, `value jsonb`, `is_public`). No rows inspected/confirmed; no settings UI verified. |
| Draft/published + preview | PARTIAL | `pages.status` enum (`draft..archived`), `content_items.status`; public queries filter `status='published'`. No preview route for drafts verified. No revalidation on publish verified. |
| Revision history | PARTIAL | `content_revisions` for content_items only; auto-snapshot trigger. No page revisions; no restore UI. |
| Middleware (admin gate) | MISSING | **No `src/middleware.ts`**. Guards live only inside page components. |
| E2E / Playwright | MISSING | `@playwright/test` not installed; no E2E suite. |
| Accessibility testing | MISSING | `axe-core` present only as a transitive dependency; no axe tests. |

---

## 5. Uncommitted working-tree changes (from a prior incomplete pass)

`git status` shows modifications to:
- `src/app/(public)/page.tsx`
- `src/app/admin/pages/[pageId]/page.tsx`
- `src/components/public/page-sections.tsx`
- `src/features/pages/actions.ts`
- `src/features/pages/helpers.ts`
- `src/lib/validation/cms.ts`

Plus untracked `src/components/public/home/*` (home-hero, home-about, home-approach, home-cta, home-featured-list, home-newsletter, home-page-sections, home-section, home-stats, index.ts), `src/components/public/{about,approach,cta,illustration,newsletter,tagline}-section.tsx`, `next-env.d.ts`, `.kilo/`, `.tmp/`, `.tools/`.

These changes implement a **generic block-based CMS** that does NOT match design reference `3.html` and are left uncommitted. They will be superseded by this implementation.

---

## 6. Baseline command results (2026-11-18)

| Command | Result |
|---|---|
| `npm run typecheck` | PASS — 0 errors |
| `npm test` | PASS — 26 files, 258 tests passed |
| `npm run lint` | FAIL — exit 1; 5 errors, 25 warnings |
| `npm run build` | PASS — all routes build |
| `npx supabase start` | BLOCKED — Docker/Podman not installed |
| Direct `pg` to hosted DB | BLOCKED — `SUPABASE_DB_PASSWORD` invalid (`28P01`) |
| REST with anon key | WORKS — published pages readable; drafts hidden; protected tables denied |
| REST with service-role key | **403 on every table** — no table grants for `service_role` |

---

## 7. Keep / fix / rewrite / delete decision

| Item | Decision | Reason |
|---|---|---|
| `pages`, `page_translations`, `page_sections`, `site_settings` tables | KEEP | Already migrated, RLS-protected, drafted/published model exists; home page row exists. Reuse rather than add tables (no bloat). |
| `content_revisions` | KEEP (extend to pages) | Revision history required by task; exists for content_items, add same pattern for pages. |
| `media_assets`, `media_usage`, buckets | FIX | `public-media` bucket missing (default `bucket_id` references a non-existent bucket). Create it, add public read policy. |
| 11 roles | FIX | Reduce to minimal set with real behavioral difference: **admin** + **editor** (see `docs/roles.md`). Remove contributor/communications/finance/safeguarding/media/programme/auditor roles & permissions that have no distinct behavior in scope. |
| `src/middleware.ts` | ADD | Missing entirely; required to block `/admin` at the edge for unauthenticated/unauthorized requests. |
| `createAdminClient()` / service_role | FIX | `service_role` lacks all table grants; either grant needed privileges or route admin writes through the session client + RLS (preferred, matches existing actions). |
| Homepage UI (`DefaultHomeContent`) | REWRITE | Must faithfully implement `docs/reference/3.html` and be CMS-driven. |
| Uncommitted `src/components/public/home/*` + generic section components | DELETE / REPLACE | They implement a different design than the reference; superseded by reference-faithful components. |
| Draft/publish + preview + revalidation | BUILD | Partially present in data model; not wired end-to-end for the homepage. |
| Existing 258 Vitest tests | KEEP | All pass; extend with new schema/media/permission tests. |

---

## 8. Open blocks (not yet resolvable in this environment)

- **Local Supabase (Docker) unavailable** → RLS tests cannot run against a live local instance (task Phase 5.2). Fallback: REST grant probes + migration-source review + unit-tested permission helpers. Documented as a known limitation in `docs/FINAL_REPORT.md`.
- **`SUPABASE_DB_PASSWORD` invalid** → cannot run `db:push`/`db:types` against the hosted project; migrations are applied (`upToDate`) but schema can't be re-introspected via SQL. Seed migration will be added as a versioned SQL file (not executed against prod until credentials are fixed).
- **No Supabase Auth instance exercised** → auth flow is code-verified, not live-verified.
