-- ---------------------------------------------------------------------------
-- Repair the Navigation module
-- ---------------------------------------------------------------------------
-- Older seed runs inserted navigation items with `on conflict do nothing`, but
-- `navigation_items` had no unique constraint, so every re-run added another
-- copy of the same link. The public header now reads this table directly, so
-- duplicates would render the same destination many times.
--
-- This migration:
--   1. repairs the renamed `/kids` route to `/kids-corner`,
--   2. repoints any children of duplicate rows to the surviving row,
--   3. removes duplicate menu entries, and
--   4. adds the unique index that makes future seeds idempotent.
--
-- Idempotent: safe to re-run.
-- ---------------------------------------------------------------------------

begin;

-- 1. Renamed route -----------------------------------------------------------
update public.navigation_items
set href = '/kids-corner'
where href in ('/kids', '/kids/');

-- 2. Repoint children --------------------------------------------------------
-- Keep the visible row first, then the lowest sort order, then the oldest id.
with ranked as (
  select
    id,
    first_value(id) over (
      partition by menu_id, coalesce(parent_id::text, ''), label, href
      order by is_visible desc, sort_order asc, id asc
    ) as keep_id
  from public.navigation_items
)
update public.navigation_items as child
set parent_id = ranked.keep_id
from ranked
where child.parent_id = ranked.id
  and ranked.id <> ranked.keep_id;

-- 3. Remove duplicates -------------------------------------------------------
with ranked as (
  select
    id,
    row_number() over (
      partition by menu_id, coalesce(parent_id::text, ''), label, href
      order by is_visible desc, sort_order asc, id asc
    ) as position
  from public.navigation_items
)
delete from public.navigation_items as item
using ranked
where item.id = ranked.id
  and ranked.position > 1;

-- 4. Prevent duplicates ------------------------------------------------------
-- `parent_id` is nullable, and Postgres considers NULLs distinct in a plain
-- unique index, so normalise it to the all-zero UUID in the index expression.
create unique index if not exists navigation_items_unique_entry
  on public.navigation_items (
    menu_id,
    coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid),
    label,
    href
  );

commit;
