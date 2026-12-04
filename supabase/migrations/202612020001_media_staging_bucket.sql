begin;

-- Private holding bucket for media whose rights are not cleared yet.
--
-- Uploads with a pending/restricted/expired rights status are written here by
-- the application. When an editor records a cleared status (owned, licensed or
-- permission_recorded) the object is moved to `public-media` and only then
-- becomes anonymously readable. There is deliberately no anon policy for this
-- bucket.
--
-- Note: Supabase serves `public-media` objects through the public CDN path,
-- which bypasses RLS, so the protection comes from keeping uncleared bytes out
-- of that bucket. Any assets uploaded before this migration whose rights are
-- still pending should be re-staged by an operator (set their rights status in
-- the admin UI, or move the object and update `media_assets.bucket_id`).
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values (
  'media-staging',
  'media-staging',
  false,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'application/pdf',
    'video/mp4',
    'video/webm'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Media managers need read access to staging so the app can move objects out
-- of it. The existing public read policy still covers `public-media` only.
drop policy if exists media_manager_read on storage.objects;
create policy media_manager_read on storage.objects for select to authenticated
using (
  bucket_id in ('public-media','private-documents','media-staging')
  and app_private.has_permission('media.manage')
);

drop policy if exists media_manager_upload on storage.objects;
create policy media_manager_upload on storage.objects for insert to authenticated
with check (
  bucket_id in ('public-media','private-documents','media-staging')
  and app_private.has_permission('media.manage')
);

drop policy if exists media_manager_update on storage.objects;
create policy media_manager_update on storage.objects for update to authenticated
using (
  bucket_id in ('public-media','private-documents','media-staging')
  and app_private.has_permission('media.manage')
)
with check (
  bucket_id in ('public-media','private-documents','media-staging')
  and app_private.has_permission('media.manage')
);

drop policy if exists media_manager_delete on storage.objects;
create policy media_manager_delete on storage.objects for delete to authenticated
using (
  bucket_id in ('public-media','private-documents','media-staging')
  and app_private.has_permission('media.manage')
);

commit;
