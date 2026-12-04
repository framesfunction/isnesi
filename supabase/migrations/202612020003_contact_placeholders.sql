begin;

-- Remove placeholder contact details from seeded content. The public site hides
-- empty values, so it is better to publish nothing than to show a fake number
-- or a `#` social link. Staff can add the real details through the settings
-- editor once they are confirmed. Labels are kept so re-entering a real value
-- is a one-field change.

-- Homepage contact section.
update public.page_sections
set config = (config - 'phoneValue' - 'phoneHref' - 'socials')
  || jsonb_build_object(
    'locationValue', 'Cameroon',
    'socials', '[]'::jsonb
  )
where section_type = 'contact'
  and config::text like '%OFFICIAL NUMBER%';

-- Site-wide contact settings.
update public.site_settings
set value = value || jsonb_build_object(
  'email', 'hello@isnesi.org',
  'emailHref', 'mailto:hello@isnesi.org',
  'location', 'Cameroon',
  'phone', '',
  'phoneHref', '',
  'socialLabel', 'Follow along',
  'socials', '[]'::jsonb
), updated_at = now()
where key = 'contact'
  and value::text like '%OFFICIAL NUMBER%';

update public.site_settings
set value = value || jsonb_build_object('whatsapp', ''), updated_at = now()
where key = 'social'
  and value::text like '%237000000000%';

commit;
