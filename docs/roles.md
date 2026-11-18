# ISNESI Roles & Permissions

**Source:** Phase 0 audit (`docs/audit/cms-audit.md`). The migrated schema defines 11
roles, but most have no distinct behavior in the scope of this site (homepage CMS
+ media + settings). Per the non-negotiable "no bloat" rule, only roles with a
real behavioral difference are kept.

---

## Kept roles (minimal set)

| Role | Key | Behavioral difference (what only this role can do) |
|---|---|---|
| **Administrator** | `admin` | Full CMS: create/edit/review/publish/unpublish pages & sections, manage site settings (nav, footer, contact, social, SEO), manage media library (upload/replace/delete), publish scheduled content, manage users & role assignments. |
| **Editor** | `editor` | Create and edit pages & sections, manage media metadata (alt text, caption, replace file), review content. **Cannot** publish/unpublish, **cannot** change site settings, **cannot** manage users. |

## Removed roles (no distinct behavior in scope)

`super_admin`, `website_admin`, `content_editor`, `content_contributor`,
`communications_officer`, `finance_officer`, `safeguarding_officer`,
`safeguarding_lead`, `media_manager`, `programme_manager`, `auditor`.

These were either superseded by `admin`/`editor` or concern modules (donations,
newsletter, safeguarding, finance, kids) outside this task's scope. Their tables
(`roles`, `permissions`, `role_permissions`, `user_roles`) remain in the schema
because other modules reference them, but the CMS code only recognizes `admin`
and `editor`. Any role rows inserted for removed keys are ignored by the CMS
permission checks.

---

## Permission matrix

| Permission | admin | editor | Meaning |
|---|---|---|---|
| `admin.access` | ✓ | ✓ | Enter the /admin application |
| `pages.manage` | ✓ | ✓ | Create/edit sections and pages (structure) |
| `content.create` | ✓ | ✓ | Create draft content |
| `content.edit_any` | ✓ | ✓ | Edit any page/section |
| `content.review` | ✓ | ✓ | Review content (leave review state) |
| `content.publish` | ✓ | ✗ | Publish / unpublish pages (triggers revalidation) |
| `media.manage` | ✓ | ✓ | Upload/replace/delete media, edit metadata |
| `settings.manage` | ✓ | ✗ | Edit site-wide settings (nav, footer, contact, social, SEO) |
| `users.manage` | ✓ | ✗ | Manage users and role assignments |
| `audit.read` | ✓ | ✗ | Read audit log |

---

## Enforcement layers

1. **RLS (database, final authority).** Policies on `pages`, `page_translations`,
   `page_sections`, `site_settings`, `media_assets`, `media_usage` gate every
   query on `app_private.has_permission(<key>)` evaluated against
   `auth.uid()`. Authenticated users with no role (or an inactive profile)
   resolve to zero permissions → every RLS check fails.

2. **Server actions / route handlers.** Each CMS action calls
   `assertPermission(<key>)` (from `src/lib/auth/guards.ts`) which resolves the
   current user from the session and returns `null` when the caller lacks the
   permission. Actions return `actionForbidden()` — a failed save never looks
   like a success.

3. **UI visibility.** Navigation and form affordances are rendered only when
   `can(subject, <key>)` is true. Hiding a button is never treated as a security
   control; RLS and the action-layer check are the real enforcement.

## Access for a logged-in user with no role

Such a user is authenticated (`auth.uid()` set) but `user_roles` returns no
active grants, so `can(subject, *)` is `false` for every permission and every
RLS policy fails. They can reach `/login` and `/`, but `/admin` redirects to
`/no-access`, and all CMS actions return forbidden. Proven by the unit tests in
`src/lib/permissions/can.test.ts` (inactive-profile / empty-permissions denial)
and by the RLS policy source (`using(app_private.has_permission(...))`).
