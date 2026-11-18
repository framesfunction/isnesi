-- Fix: `service_role` had no table privileges at all, so every privileged
-- server path (cron publishing, service jobs) failed with 42501 permission
-- denied. Grant the CMS/media tables it needs to touch.
--
-- service_role bypasses RLS and never reaches the browser, so these grants are
-- safe provided every caller first verifies the actor server-side and writes an
-- audit record (see src/lib/supabase/admin.ts).

grant usage on schema public to service_role;

grant select, insert, update, delete on
  public.pages,
  public.page_translations,
  public.page_sections,
  public.page_revisions,
  public.site_settings,
  public.media_assets,
  public.media_usage,
  public.content_items,
  public.content_translations,
  public.content_approvals,
  public.content_revisions
to service_role;

grant usage, select on all sequences in schema public to service_role;

commit;
