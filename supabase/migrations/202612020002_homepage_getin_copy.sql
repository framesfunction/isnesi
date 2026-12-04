begin;

-- The homepage Get Involved section used to be a client-only demo form. Its
-- seeded copy told visitors the form was a demo and that nothing was sent to
-- ISNESI. The form now submits to the real enquiry queue, so remove that copy
-- from existing installs.
update public.page_sections
set config = (config - 'disclaimer')
  || jsonb_build_object(
    'referralNote',
    'For child referrals, provide only the minimum information needed for our team to make a safe first contact. Do not include medical records or sensitive details.'
  )
where section_type = 'getin';

commit;
