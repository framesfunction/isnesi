-- Seed the homepage with the exact copy from the design reference
-- (docs/reference/3.html) so the public page renders identically before any
-- editorial edits. Idempotent: safe to re-run.

-- ---------------------------------------------------------------------------
-- Home page record
-- ---------------------------------------------------------------------------
insert into public.pages(id, slug, page_type, status, show_in_navigation, sort_order, published_at)
values (
  '11111111-1111-1111-1111-111111111111',
  'home',
  'landing',
  'published',
  true,
  0,
  now()
)
on conflict (slug) do update set
  page_type = excluded.page_type,
  status = excluded.status,
  show_in_navigation = excluded.show_in_navigation,
  sort_order = excluded.sort_order,
  updated_at = now();

-- ---------------------------------------------------------------------------
-- Home page English translation
-- ---------------------------------------------------------------------------
insert into public.page_translations(page_id, locale, title, excerpt, seo_title, seo_description, body)
values (
  (select id from public.pages where slug = 'home'),
  'en',
  'ISNESI — We Leave No Child Behind',
  'ISNESI helps every child learn, belong and thrive through inclusive education and community-led support.',
  'ISNESI — We Leave No Child Behind',
  'ISNESI helps every child learn, belong and thrive through inclusive education and community-led support.',
  '{}'
)
on conflict (page_id, locale) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  body = excluded.body;

-- ---------------------------------------------------------------------------
-- Helper: upsert a page section
-- ---------------------------------------------------------------------------
do $$
declare
  home_id uuid;
begin
  -- Resolve the live home page id. The insert above uses `on conflict (slug)`,
  -- so an existing page keeps its own id and a hardcoded uuid would break the
  -- page_sections foreign key.
  select id into home_id from public.pages where slug = 'home';

  if home_id is null then
    raise exception 'seed_homepage: home page was not created';
  end if;

  -- Remove prototype-only sections (for example the old `home-hero` block) so
  -- they cannot render alongside the reference sections. Explicitly seeded keys
  -- are preserved by the upserts below.
  delete from public.page_sections
  where page_id = home_id
    and section_key not in (
      'hero', 'stats', 'about', 'programs', 'impact-use', 'kids', 'stories',
      'news', 'getin', 'donate', 'partners', 'newsletter', 'contact'
    );

  -- Hero (id=home)
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'hero', 'hero', 1, true,
    jsonb_build_object(
      'eyebrow', 'A brighter, more inclusive tomorrow',
      'title', 'Every child can belong.',
      'description', 'We help make learning welcoming and accessible for children with disabilities and other vulnerable children — because every child deserves the chance to shine.',
      'lead', 'We help make learning welcoming and accessible for children with disabilities and other vulnerable children — because every child deserves the chance to shine.',
      'mediaId', null,
      'altText', 'Children learning together in a bright classroom',
      'actions', jsonb_build_array(
        jsonb_build_object('label','Explore our work ✦','href','#work','emphasis','primary'),
        jsonb_build_object('label','Be part of it','href','#involved','emphasis','outline')
      ),
      'stickerOne', 'Big dreams belong here!',
      'stickerTwo', 'Everyone is welcome ✨',
      'tagline', 'We Leave No Child Behind.',
      'diversityNote', 'Disability is part of human diversity.',
      'variant', 'brand',
      'isEnabled', true
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Stats (id=impact)
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'stats', 'stats', 2, true,
    jsonb_build_object(
      'title', null,
      'description', null,
      'items', jsonb_build_array(
        jsonb_build_object('value', 250, 'label', 'Children reached*'),
        jsonb_build_object('value', 35, 'label', 'Educators supported*'),
        jsonb_build_object('value', 18, 'label', 'Community activities*'),
        jsonb_build_object('value', 12, 'label', 'Partners engaged*')
      ),
      'footnote', '*Illustrative demo figures. Replace with verified ISNESI monitoring data before publication.'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- About (id=about)
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'about', 'about', 3, true,
    jsonb_build_object(
      'eyebrow', 'Hello, we''re ISNESI!',
      'heading', 'A world where every child has room to grow.',
      'intro', 'ISNESI (Inclusive Special Needs Education & Social Innovation) works with children, families, educators and communities to build a more inclusive society. We focus on strengths, remove barriers and make participation possible.',
      'visionTitle', 'Our vision',
      'visionBody', 'To build an inclusive and equitable society where every child and person with a disability has equal access to quality education, opportunities, dignity, and full participation in community life.',
      'missionTitle', 'Our mission',
      'missionBody', 'To promote inclusive and special needs education through innovative, accessible, and community-driven solutions that empower children with disabilities and other vulnerable children to learn, thrive, and participate fully in society.',
      'mediaId', null,
      'altText', 'Simple illustration of a child growing from an open book, representing learning and opportunity'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Programs (id=work)
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'programs', 'programs', 4, true,
    jsonb_build_object(
      'eyebrow', 'What we do',
      'heading', 'Little steps. Big possibilities.',
      'intro', 'We bring people together around six areas of action that help children learn, participate and thrive.',
      'items', jsonb_build_array(
        jsonb_build_object('icon','📚','title','Inclusive Education','body','Promoting equal access to quality education for children with disabilities.'),
        jsonb_build_object('icon','💚','title','Special Needs Support','body','Providing educational, psychosocial, and developmental support tailored to individual needs.'),
        jsonb_build_object('icon','💡','title','Social Innovation','body','Developing practical and sustainable solutions to barriers faced by persons with disabilities.'),
        jsonb_build_object('icon','🌱','title','Capacity Building','body','Training teachers, parents, caregivers, communities, and stakeholders on inclusive practices.'),
        jsonb_build_object('icon','📣','title','Advocacy & Awareness','body','Challenging discrimination, stigma, and exclusion while promoting disability rights.'),
        jsonb_build_object('icon','🤝','title','Partnerships','body','Working with government, schools, communities, NGOs, OPDs, and other stakeholders to advance inclusion.')
      ),
      'columns', '3'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Impact / use of donations
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'impact-use', 'impact', 5, true,
    jsonb_build_object(
      'eyebrow', 'Your support in action',
      'heading', 'Every contribution helps open a door.',
      'intro', 'Donations can help strengthen inclusive learning, practical support for children and families, and community-led solutions.',
      'ctaLabel', 'Make a difference ♥',
      'ctaHref', '#donate',
      'chartTitle', 'How donations may be used',
      'chartNote', 'Example allocation for layout demonstration.',
      'bars', jsonb_build_array(
        jsonb_build_object('label','Programmes & direct support','pct',65,'color','brand'),
        jsonb_build_object('label','Operations & delivery','pct',20,'color','leaf'),
        jsonb_build_object('label','Monitoring & accountability','pct',15,'color','coral')
      ),
      'disclaimer', 'Replace these illustrative percentages with approved financial reporting before launch.'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Kids' Corner
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'kids', 'kids', 6, true,
    jsonb_build_object(
      'eyebrow', 'A little space for big imaginations',
      'heading', 'Welcome to the Kids'' Corner!',
      'intro', 'A cheerful space for children to explore stories, creative activities, learning games and ideas about friendship, kindness and inclusion.',
      'ctaLabel', 'Kids'' Corner coming soon ✨',
      'ctaHref', '#contact'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Stories
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'stories', 'stories', 7, true,
    jsonb_build_object(
      'eyebrow', 'Stories from our community',
      'heading', 'Every child has a story worth sharing.',
      'intro', 'Celebrate the creativity, determination and achievements of children, families and educators.',
      'items', jsonb_build_array(
        jsonb_build_object('pill','In the classroom','title','Learning is better when we learn together','body','Discover simple ways educators can help every learner take part.','linkLabel','Read the story →','linkHref','#contact','image',null,'altText','Teacher helping children learn together'),
        jsonb_build_object('pill','Children''s voices','title','Every voice deserves to be heard','body','Listening to children helps us build support around what matters to them.','linkLabel','Read the story →','linkHref','#contact','image',null,'altText','Young child smiling outdoors'),
        jsonb_build_object('pill','Community','title','Growing stronger, side by side','body','Families and communities are powerful partners in inclusion.','linkLabel','Read the story →','linkHref','#contact','image',null,'altText','Children spending time together outdoors')
      )
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- News
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'news', 'news', 8, true,
    jsonb_build_object(
      'eyebrow', 'What''s happening',
      'heading', 'News, notes & happy updates.',
      'intro', 'Find programme news, upcoming activities, opportunities and announcements from ISNESI.',
      'ctaLabel', 'Ask us for updates →',
      'ctaHref', '#contact'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Get involved (id=involved)
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'getin', 'getin', 9, true,
    jsonb_build_object(
      'eyebrow', 'Join the ISNESI family',
      'heading', 'There are so many ways to help.',
      'intro', 'Share your time, explore a partnership or connect a child and family with support.',
      'referralNote', 'For child referrals, provide only the minimum information needed for our team to make a safe first contact. Do not include medical records or sensitive details in this demo form.',
      'tabs', jsonb_build_array('Volunteer','Partner','Refer a child'),
      'submitLabel', 'Send enquiry →',
      'disclaimer', 'Demo only: information stays in this browser session and is not sent to ISNESI. Connect a secure backend before launch.'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Donate (id=donate)
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'donate', 'donate', 10, true,
    jsonb_build_object(
      'eyebrow', 'Make a gift',
      'heading', 'Help every child shine.',
      'intro', 'Choose a contribution to support inclusive education and community-led action.',
      'frequencies', jsonb_build_array('One-time','Monthly'),
      'amounts', jsonb_build_array('2,500','5,000','10,000','25,000'),
      'customLabel', 'Custom amount (XAF)',
      'methods', jsonb_build_array('Mobile Money','Card','Bank transfer'),
      'paymentNote', 'Mobile Money selected. Secure payment instructions will appear once a provider is connected.',
      'continueLabel', 'Continue to donate ♥',
      'disclaimer', 'No payment is processed in this prototype. Never enter a PIN or card details here.',
      'asideTitle', 'Your kindness can make room for possibility.',
      'asideBody', 'Before launch, ISNESI should publish verified payment details, donation receipts policy, audited financial reports and a clear privacy notice. Thank you for standing with children and families.'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Partners
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'partners', 'partners', 11, true,
    jsonb_build_object(
      'eyebrow', 'Better together',
      'heading', 'Our partners',
      'intro', 'We value the organisations and communities working alongside us.',
      'items', jsonb_build_array(
        jsonb_build_object('name','PARTNER LOGO','logo',null,'altText',null),
        jsonb_build_object('name','PARTNER LOGO','logo',null,'altText',null),
        jsonb_build_object('name','PARTNER LOGO','logo',null,'altText',null),
        jsonb_build_object('name','PARTNER LOGO','logo',null,'altText',null)
      )
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Newsletter
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'newsletter', 'newsletter', 12, true,
    jsonb_build_object(
      'heading', 'Good news in your inbox!',
      'intro', 'Get occasional ISNESI updates, stories and opportunities.',
      'inputPlaceholder', 'Your email address',
      'buttonLabel', 'Sign me up',
      'consentLabel', 'I agree to receive ISNESI news and updates by email.'
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

  -- Contact (id=contact)
  insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config)
  values (
    home_id, 'contact', 'contact', 13, true,
    jsonb_build_object(
      'eyebrow', 'Say hello',
      'heading', 'Let''s make inclusion happen together.',
      'intro', 'Have a question, an idea or a way to work together? We''d love to hear from you.',
      'emailLabel', 'Email',
      'emailValue', 'hello@isnesi.org',
      'emailHref', 'mailto:hello@isnesi.org',
      'locationLabel', 'Location',
      'locationValue', 'Cameroon · Add verified office address',
      'phoneLabel', 'Phone / WhatsApp',
      'phoneValue', '+237 [OFFICIAL NUMBER]',
      'phoneHref', 'https://wa.me/237000000000',
      'socialLabel', 'Follow along',
      'socials', jsonb_build_array(
        jsonb_build_object('platform','Facebook','url','#'),
        jsonb_build_object('platform','Instagram','url','#'),
        jsonb_build_object('platform','LinkedIn','url','#')
      )
    )
  )
  on conflict (page_id, section_key) do update set
    section_type = excluded.section_type,
    sort_order = excluded.sort_order,
    is_enabled = excluded.is_enabled,
    config = excluded.config;

end $$;

-- ---------------------------------------------------------------------------
-- Site-wide settings (public)
-- ---------------------------------------------------------------------------
insert into public.site_settings(key, value, is_public, updated_by)
values (
  'seo',
  jsonb_build_object(
    'title', 'ISNESI — We Leave No Child Behind',
    'description', 'ISNESI helps every child learn, belong and thrive through inclusive education and community-led support.',
    'themeColor', '#1B3FA0',
    'siteName', 'ISNESI'
  ),
  true,
  null
)
on conflict (key) do update set value = excluded.value, is_public = true, updated_at = now();

insert into public.site_settings(key, value, is_public, updated_by)
values (
  'nav',
  jsonb_build_array(
    jsonb_build_object('label','About','href','#about'),
    jsonb_build_object('label','Our Work','href','#work'),
    jsonb_build_object('label','Impact','href','#impact'),
    jsonb_build_object('label','Stories','href','#stories'),
    jsonb_build_object('label','News','href','#news'),
    jsonb_build_object('label','Get Involved','href','#involved'),
    jsonb_build_object('label','Contact','href','#contact')
  ),
  true,
  null
)
on conflict (key) do update set value = excluded.value, is_public = true, updated_at = now();

insert into public.site_settings(key, value, is_public, updated_by)
values (
  'footer',
  jsonb_build_object(
    'tagline', 'We Leave No Child Behind.',
    'text', E'We Leave No Child Behind.\nDisability is part of human diversity.',
    'copyrightHolder', 'ISNESI',
    'social', jsonb_build_array(
      jsonb_build_object('platform','Facebook','url','#'),
      jsonb_build_object('platform','Instagram','url','#'),
      jsonb_build_object('platform','LinkedIn','url','#')
    ),
    'columns', jsonb_build_array(
      jsonb_build_object('heading','Discover','links', jsonb_build_array(
        jsonb_build_object('label','About us','href','#about'),
        jsonb_build_object('label','Our work','href','#work'),
        jsonb_build_object('label','Our impact','href','#impact'),
        jsonb_build_object('label','Stories','href','#stories')
      )),
      jsonb_build_object('heading','Get involved','links', jsonb_build_array(
        jsonb_build_object('label','Volunteer','href','#involved'),
        jsonb_build_object('label','Partner','href','#involved'),
        jsonb_build_object('label','Refer a child','href','#involved'),
        jsonb_build_object('label','Donate','href','#donate')
      )),
      jsonb_build_object('heading','More','links', jsonb_build_array(
        jsonb_build_object('label','News','href','#news'),
        jsonb_build_object('label','Contact','href','#contact'),
        jsonb_build_object('label','Privacy & accessibility','href','#contact')
      ))
    )
  ),
  true,
  null
)
on conflict (key) do update set value = excluded.value, is_public = true, updated_at = now();

insert into public.site_settings(key, value, is_public, updated_by)
values (
  'contact',
  jsonb_build_object(
    'email', 'hello@isnesi.org',
    'emailHref', 'mailto:hello@isnesi.org',
    'location', 'Cameroon · Add verified office address',
    'phone', '+237 [OFFICIAL NUMBER]',
    'phoneHref', 'https://wa.me/237000000000',
    'socialLabel', 'Follow along',
    'socials', jsonb_build_array(
      jsonb_build_object('platform','Facebook','url','#'),
      jsonb_build_object('platform','Instagram','url','#'),
      jsonb_build_object('platform','LinkedIn','url','#')
    )
  ),
  true,
  null
)
on conflict (key) do update set value = excluded.value, is_public = true, updated_at = now();

insert into public.site_settings(key, value, is_public, updated_by)
values (
  'social',
  jsonb_build_object(
    'whatsapp', 'https://wa.me/237000000000'
  ),
  true,
  null
)
on conflict (key) do update set value = excluded.value, is_public = true, updated_at = now();

commit;
