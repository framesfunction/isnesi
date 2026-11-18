-- Revision history for pages: snapshot every publish/save so an editor can
-- restore the last N versions after a bad edit. Mirrors the existing
-- `content_revisions` pattern used for content_items.

create table if not exists public.page_revisions (
  id bigint generated always as identity primary key,
  page_id uuid not null references public.pages(id) on delete cascade,
  revision_no integer not null,
  snapshot jsonb not null,
  changed_by uuid references auth.users(id) on delete set null,
  change_note text,
  created_at timestamptz not null default now(),
  unique(page_id, revision_no)
);

create index page_revisions_page_idx on public.page_revisions(page_id, revision_no desc);

alter table public.page_revisions enable row level security;
revoke all on public.page_revisions from anon, authenticated;
grant select on public.page_revisions to authenticated;

-- Editors/admins can read revisions of pages they can manage.
create policy cms_admin_read_page_revisions on public.page_revisions for select to authenticated
  using(app_private.has_permission('pages.manage') or app_private.has_permission('content.edit_any'));

-- Capture an immutable snapshot on every page update.
create or replace function app_private.snapshot_page()
returns trigger language plpgsql set search_path = ''
as $$
declare n integer;
begin
  select coalesce(max(revision_no),0)+1 into n
  from public.page_revisions where page_id=new.id;
  insert into public.page_revisions(page_id, revision_no, snapshot, changed_by)
  values(new.id, n, to_jsonb(new), (select auth.uid()));
  return new;
end $$;

create trigger page_snapshot
after update on public.pages
for each row execute function app_private.snapshot_page();

commit;
