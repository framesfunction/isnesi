# ISNESI Admin Guide

This guide is for ISNESI staff who edit the public website. It covers the
homepage editor, the media library, site settings and publishing.

Sign in at `/login` with your staff account. If you can sign in but see "no
access", your account exists but has no role yet — ask an administrator to
assign one (see `docs/roles.md`).

---

## 1. The homepage is made of CMS sections

The public homepage is **not hardcoded**. It loads the `home` page from the CMS
and renders its enabled sections in `sort_order`. The layout (grid, spacing,
responsive behaviour) lives in code; the words, links and images live in the
database.

There are 13 section types:

| Key (typical) | Type | What it shows |
|---|---|---|
| `hero` | `hero` | Headline, lead paragraph, buttons, photo, stickers |
| `stats` | `stats` | Four headline numbers |
| `about` | `about` | Mission copy, values, photo |
| `programs` | `programs` | Programme cards |
| `impact-use` | `impact` | Impact bars and quote |
| `kids` | `kids` | Kids' corner panel |
| `stories` | `stories` | Story cards |
| `news` | `news` | Latest updates |
| `getin` | `getin` | Ways to get involved |
| `donate` | `donate` | Donation call to action |
| `partners` | `partners` | Partner logos |
| `newsletter` | `newsletter` | Consent-first email signup |
| `contact` | `contact` | Contact details and social links |

A section whose type is not in this list is ignored by the public page. The
admin list still shows it so it can be deleted.

## 2. Editing the homepage

1. Go to **`/admin/homepage`**.
2. You will see the page status (`published` / `draft`) and every section in
   order.
3. Click a section name to open its editor.
4. Change the fields and choose **Save**.
5. Use **Hide** / **Show** to toggle a section without deleting it.
6. Use **Up** / **Down** to reorder sections.
7. Use **Delete** to remove a section permanently.

Changes to a published page go live after the public page's five-minute
revalidation window, or immediately after a redeploy.

### Hero section

The hero is the only section with a media picker in the first release:

- **Title** — the `<h1>`. The word "belong." is highlighted automatically, as in
  the reference design.
- **Eyebrow**, **lead**, **description**, **tagline** — supporting copy.
- **Actions** — label + link + emphasis (`primary` / `outline`). Keep one primary
  action.
- **Media** — choose an image from the media library. Always give it alt text
  that describes what a child or family is doing, not "image of child".
- **Stickers** — the two small rotated labels on the photo.

### Newsletter section

The form is the real, consent-first signup used across the site. The editor can
change the heading, intro, input placeholder, button label and consent label,
but cannot remove the consent checkbox: consent is required by the server.

## 3. Publishing

The homepage has its own publish controls:

- **Publish homepage** — makes the page publicly readable.
- **Unpublish** — hides the page. Visitors get the not-found page.

Only users with publish permission can publish. Editors can prepare and save
content but cannot publish it.

Scheduled publishing runs through `/api/cron/publish-scheduled`; see
`docs/OPERATIONS.md`.

## 4. Media library

Open **`/admin/media`**.

- Upload images and documents, then edit alt text, caption and focal point.
- The media picker in the homepage editor reads from this library.
- Public images are served from Supabase Storage. Uploads require the
  `public-media` bucket; if it is missing, ask an administrator to create it
  (see the migration notes in `docs/FINAL_REPORT.md`).
- Never upload images of identifiable children without the consent recorded in
  the safeguarding process.

## 5. Site settings

Open **`/admin/settings`** (requires `settings.manage`).

Five structured keys drive the public chrome. Each has a JSON editor:

| Key | Used by |
|---|---|
| `seo` | Default title, description, Open Graph image, theme colour |
| `nav` | Header navigation links |
| `footer` | Footer text, tagline, columns, social links, copyright holder |
| `contact` | Homepage contact block (email, phone, location, social) |
| `social` | WhatsApp link for the floating contact button |

Example `nav` value:

```json
[
  { "label": "About", "href": "/about" },
  { "label": "Our work", "href": "/programmes" },
  { "label": "Stories", "href": "/stories" }
]
```

Use real routes. Older `#about`-style anchors are still accepted and are mapped
to the matching page at read time, but a route works from every page.

Example `footer` value:

```json
{
  "text": "ISNESI helps every child learn, belong and thrive.",
  "tagline": "We Leave No Child Behind.",
  "columns": [
    {
      "heading": "Discover",
      "links": [{ "label": "About us", "href": "/about" }]
    }
  ],
  "social": [{ "platform": "Facebook", "url": "https://facebook.com/…" }],
  "copyrightHolder": "ISNESI"
}
```

Invalid JSON is rejected server-side with a field error; nothing is saved.
Values that do not start with `{` or `[` are stored as plain strings. Secrets
and API keys are **never** stored here.

The **Add or update any setting** form below the structured editors accepts an
arbitrary key for advanced use. Prefer the structured editors.

## 6. Roles in practice

| Role | Can do | Cannot do |
|---|---|---|
| **Administrator** (`admin`) | Everything below, plus publish/unpublish, site settings, media deletion, users and roles | — |
| **Editor** (`editor`) | Create/edit pages and sections, edit media metadata, review content | Publish, change site settings, manage users |

Authorization is enforced by Row Level Security and server-side checks, not by
hiding buttons. Hiding a control is only a convenience.

## 7. If something looks wrong

- **Homepage only shows the hero / old sections** — the new seed migration has
  not been applied. See `docs/FINAL_REPORT.md` → Blocked.
- **Uploads fail** — the `public-media` storage bucket is missing.
- **Settings show fallback text** — the `nav` / `footer` / `contact` / `social`
  keys are absent; save them from `/admin/settings`.
- **"Database not connected"** — Supabase environment variables are missing or
  wrong; check `docs/CONFIGURATION.md`.
