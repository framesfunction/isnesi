begin;

-- The reference homepage seed stored placeholder `#` social links in the
-- footer. The public footer already hides URLs that are empty or `#`, but the
-- stored value should be clean too so staff see an empty list in the settings
-- editor instead of fake links they might believe are live.
update public.site_settings
set value = jsonb_set(
      value,
      '{social}',
      coalesce(
        (
          select jsonb_agg(item)
          from jsonb_array_elements(value -> 'social') as item
          where btrim(coalesce(item ->> 'url', '')) not in ('', '#')
        ),
        '[]'::jsonb
      )
    ),
    updated_at = now()
where key = 'footer'
  and jsonb_typeof(value -> 'social') = 'array';

commit;
