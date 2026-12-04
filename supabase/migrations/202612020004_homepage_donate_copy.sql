begin;

-- The homepage Donate section used to be a demo widget that never recorded a
-- gift. It is now a summary that links to /donate, so remove the prototype
-- fields from existing installs and replace the copy with accurate wording.
update public.page_sections
set config = (
  config
    - 'disclaimer'
    - 'frequencies'
    - 'amounts'
    - 'customLabel'
    - 'methods'
)
  || jsonb_build_object(
    'continueLabel', 'Continue to donate',
    'paymentNote', 'Choose an amount and payment method on the giving page. A payment is only confirmed by a verified provider, never by a redirect.',
    'asideBody', 'Every gift is recorded with a public reference and receipted. To give by bank transfer, or to arrange a recurring gift, contact the team.'
  )
where section_type = 'donate';

commit;
