-- ---------------------------------------------------------------------------
-- Seed content pages for admin editing
-- ---------------------------------------------------------------------------
-- Provides seeded CMS content for key pages so admins can edit rather than
-- build from scratch. Each page starts as a draft for review before publish.
-- Idempotent: safe to re-run.
--
-- NOTE: This migration creates additional CMS-managed pages beyond the homepage.
-- The homepage (slug='home') is managed separately in 202611120003_seed_homepage.sql
-- ---------------------------------------------------------------------------

begin;

-- ---------------------------------------------------------------------------
-- About page (CMS-managed)
-- ---------------------------------------------------------------------------
insert into public.pages (slug, page_type, status, show_in_navigation, sort_order)
values ('about', 'standard', 'draft', true, 1)
on conflict (slug) do update set
  page_type = excluded.page_type,
  status = excluded.status,
  show_in_navigation = excluded.show_in_navigation,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.page_translations (page_id, locale, title, excerpt, seo_title, seo_description, body)
values (
  (select id from public.pages where slug = 'about'),
  'en',
  'About ISNESI',
  'Learn who we are, why we exist, and how we work to leave no child behind.',
  'About ISNESI - Who we are & how we work',
  'ISNESI works with children, families, educators and communities to build an inclusive society where every child can learn, belong and thrive.',
  '{}'
)
on conflict (page_id, locale) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  body = excluded.body;

-- ---------------------------------------------------------------------------
-- Impact page (CMS-managed)
-- ---------------------------------------------------------------------------
insert into public.pages (slug, page_type, status, show_in_navigation, sort_order)
values ('impact', 'standard', 'draft', true, 3)
on conflict (slug) do update set
  page_type = excluded.page_type,
  status = excluded.status,
  show_in_navigation = excluded.show_in_navigation,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.page_translations (page_id, locale, title, excerpt, seo_title, seo_description, body)
values (
  (select id from public.pages where slug = 'impact'),
  'en',
  'Impact',
  'What our work changes: live counts of ISNESI programmes, partners and published stories.',
  'Impact - ISNESI Impact Report',
  'Live data showing ISNESI''s programmes, partnerships and community impact.',
  '{}'
)
on conflict (page_id, locale) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  body = excluded.body;

-- ---------------------------------------------------------------------------
-- Get Involved page (CMS-managed)
-- ---------------------------------------------------------------------------
insert into public.pages (slug, page_type, status, show_in_navigation, sort_order)
values ('get-involved', 'standard', 'draft', true, 4)
on conflict (slug) do update set
  page_type = excluded.page_type,
  status = excluded.status,
  show_in_navigation = excluded.show_in_navigation,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.page_translations (page_id, locale, title, excerpt, seo_title, seo_description, body)
values (
  (select id from public.pages where slug = 'get-involved'),
  'en',
  'Get Involved',
  'There are many ways to contribute to ISNESI''s mission of inclusive education.',
  'Get Involved with ISNESI',
  'Volunteer, partner, fundraise or give with ISNESI and help every child learn, belong and thrive.',
  '{}'
)
on conflict (page_id, locale) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  body = excluded.body;

-- ---------------------------------------------------------------------------
-- Donate page (CMS-managed)
-- ---------------------------------------------------------------------------
insert into public.pages (slug, page_type, status, show_in_navigation, sort_order)
values ('donate', 'standard', 'draft', true, 2)
on conflict (slug) do update set
  page_type = excluded.page_type,
  status = excluded.status,
  show_in_navigation = excluded.show_in_navigation,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.page_translations (page_id, locale, title, excerpt, seo_title, seo_description, body)
values (
  (select id from public.pages where slug = 'donate'),
  'en',
  'Donate',
  'Support ISNESI''s inclusive education and community programmes.',
  'Donate to ISNESI - Support Inclusive Education',
  'Choose a contribution to support inclusive education and community-led action.',
  '{}'
)
on conflict (page_id, locale) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  body = excluded.body;

-- ---------------------------------------------------------------------------
-- Contact page (CMS-managed)
-- ---------------------------------------------------------------------------
insert into public.pages (slug, page_type, status, show_in_navigation, sort_order)
values ('contact', 'standard', 'draft', true, 5)
on conflict (slug) do update set
  page_type = excluded.page_type,
  status = excluded.status,
  show_in_navigation = excluded.show_in_navigation,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.page_translations (page_id, locale, title, excerpt, seo_title, seo_description, body)
values (
  (select id from public.pages where slug = 'contact'),
  'en',
  'Contact',
  'Get in touch with ISNESI about programmes, partnerships or general questions.',
  'Contact ISNESI',
  'Contact ISNESI about programmes, partnerships, media enquiries or general questions.',
  '{}'
)
on conflict (page_id, locale) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  body = excluded.body;

-- ---------------------------------------------------------------------------
-- Partners page (CMS-managed)
-- Note: This page's content is also managed via the partners module with
-- an approval workflow. The page structure here allows CMS section editing.
-- ---------------------------------------------------------------------------
insert into public.pages (slug, page_type, status, show_in_navigation, sort_order)
values ('partners', 'standard', 'draft', true, 6)
on conflict (slug) do update set
  page_type = excluded.page_type,
  status = excluded.status,
  show_in_navigation = excluded.show_in_navigation,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.page_translations (page_id, locale, title, excerpt, seo_title, seo_description, body)
values (
  (select id from public.pages where slug = 'partners'),
  'en',
  'Partners',
  'Organisations working alongside ISNESI. Only approved partners with recorded consent are shown publicly.',
  'Our Partners - ISNESI',
  'Partners who support ISNESI''s mission of inclusive education for every child.',
  '{}'
)
on conflict (page_id, locale) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  body = excluded.body;

commit;