-- Safe reference data only. No real users, children, donors or contact records.
insert into public.site_settings(key,value,is_public) values
 ('organisation', '{"name":"ISNESI","tagline":"We Leave No Child Behind.","address":"P.O. Box 1234, Yaounde, Cameroon","phone":"+237 22 22 22 22","email":"info@isnesi.cm","opening_hours":"Mon-Fri 8:00-17:00"}', true),
 ('locales', '{"default":"en","enabled":["en"]}', true),
 ('donation', '{"currency":"XAF","enabled":false}', true),
 ('seo', '{"defaultTitle":"ISNESI — Inclusive Support for Needs and Education","defaultDescription":"Promoting inclusion, education and opportunity for children with disabilities across Cameroon.","defaultImage":"/icons/og-default.png"}', true),
 ('maintenance', '{"enabled":false,"message":"The site is temporarily offline for maintenance. Please check back soon."}', false),
 ('spam_protection', '{"enabled":true,"provider":"turnstile","site_key":""}', false),
 ('analytics', '{"enabled":true,"provider":"plausible","endpoint":"/api/collect"}', false)
on conflict (key) do nothing;

insert into public.navigation_menus(key,label) values
 ('main','Main navigation'),('footer','Footer navigation')
on conflict (key) do nothing;

insert into public.programmes(key,icon,sort_order) values
 ('inclusive-education','📚',1),
 ('special-needs-support','💚',2),
 ('social-innovation','💡',3),
 ('capacity-building','🌱',4),
 ('advocacy-awareness','📣',5),
 ('partnerships','🤝',6)
on conflict (key) do nothing;

insert into public.programme_translations(programme_id,locale,title,summary)
select id,'en',
 case key
  when 'inclusive-education' then 'Inclusive Education'
  when 'special-needs-support' then 'Special Needs Support'
  when 'social-innovation' then 'Social Innovation'
  when 'capacity-building' then 'Capacity Building'
  when 'advocacy-awareness' then 'Advocacy & Awareness'
  else 'Partnerships' end,
 case key
  when 'inclusive-education' then 'Promoting equal access to quality education for children with disabilities.'
  when 'special-needs-support' then 'Educational, psychosocial and developmental support tailored to individual needs.'
  when 'social-innovation' then 'Practical and sustainable solutions to barriers faced by persons with disabilities.'
  when 'capacity-building' then 'Training teachers, parents, caregivers, communities and stakeholders.'
  when 'advocacy-awareness' then 'Challenging discrimination, stigma and exclusion while promoting disability rights.'
  else 'Working with government, schools, communities, NGOs and stakeholders.' end
from public.programmes
on conflict (programme_id,locale) do nothing;

update public.programmes set
  objectives = case key
    when 'inclusive-education' then '["Promote enrolment of children with disabilities in mainstream schools","Adapt teaching and learning materials to different needs","Train teachers in inclusive classroom practice"]'::jsonb
    when 'special-needs-support' then '["Provide individual education plans","Offer psychosocial and developmental support","Guide families to the services they need"]'::jsonb
    when 'social-innovation' then '["Prototype low-cost assistive tools","Document solutions that work locally","Share what works with partners"]'::jsonb
    when 'capacity-building' then '["Strengthen teacher and caregiver skills","Build community knowledge of inclusive practice","Support schools to plan sustainably"]'::jsonb
    when 'advocacy-awareness' then '["Challenge stigma and discrimination","Promote the rights of persons with disabilities","Raise community awareness of inclusion"]'::jsonb
    else '["Work with government, schools and communities","Extend reach through shared programmes","Report transparently on results"]'::jsonb
  end,
  activities = case key
    when 'inclusive-education' then '["School enrolment support","Classroom adaptations","Teacher coaching"]'::jsonb
    when 'special-needs-support' then '["Individual assessments","Therapy and learning sessions","Family guidance"]'::jsonb
    when 'social-innovation' then '["Co-design workshops","Pilot projects","Learning reviews"]'::jsonb
    when 'capacity-building' then '["Training workshops","Peer learning","Follow-up mentoring"]'::jsonb
    when 'advocacy-awareness' then '["Community dialogues","Awareness campaigns","Rights information sessions"]'::jsonb
    else '["Joint planning","Resource sharing","Monitoring and reporting"]'::jsonb
  end,
  target_beneficiaries = case key
    when 'inclusive-education' then 'Children with disabilities and their schools'
    when 'special-needs-support' then 'Children with disabilities and their families'
    when 'social-innovation' then 'Persons with disabilities and local innovators'
    when 'capacity-building' then 'Teachers, parents, caregivers and communities'
    when 'advocacy-awareness' then 'Communities, leaders and decision-makers'
    else 'Communities, schools and partner organisations'
  end,
  geographic_coverage = 'Cameroon'
where key in ('inclusive-education','special-needs-support','social-innovation','capacity-building','advocacy-awareness','partnerships');

update public.programme_translations t
set body = jsonb_build_object('blocks', case p.key
    when 'inclusive-education' then '[{"type":"paragraph","text":"Inclusive education means children with disabilities learn alongside their peers, with the support that makes participation real."},{"type":"callout","text":"Every barrier we remove is a child moving forward."}]'::jsonb
    when 'special-needs-support' then '[{"type":"paragraph","text":"Support is shaped around each child: their strengths, their needs and their goals."}]'::jsonb
    when 'social-innovation' then '[{"type":"paragraph","text":"We design practical, affordable solutions to the barriers children and families face every day."}]'::jsonb
    when 'capacity-building' then '[{"type":"paragraph","text":"Skills and confidence grow when teachers, parents and communities learn together."}]'::jsonb
    when 'advocacy-awareness' then '[{"type":"paragraph","text":"We challenge stigma and promote the rights of persons with disabilities."}]'::jsonb
    else '[{"type":"paragraph","text":"Partnerships let us reach further and learn faster than working alone."}]'::jsonb
  end)
from public.programmes p
where p.id = t.programme_id and t.locale = 'en';

-- Navigation items for main menu
insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Home','/',1,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Programmes','/programmes',2,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Stories & News','/stories',3,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Get Involved','/get-involved',4,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Donate','/donate',5,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Impact','/impact',6,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Kids Corner','/kids-corner',7,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'About','/about',8,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Contact','/contact',9,true,false from public.navigation_menus m where m.key='main'
on conflict do nothing;

-- Footer navigation items
insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Privacy','/privacy',1,true,false from public.navigation_menus m where m.key='footer'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Terms','/terms',2,true,false from public.navigation_menus m where m.key='footer'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Accessibility','/accessibility',3,true,false from public.navigation_menus m where m.key='footer'
on conflict do nothing;

insert into public.navigation_items(menu_id,parent_id,label,href,sort_order,is_visible,open_new_tab)
select m.id,null,'Safeguarding','/safeguarding',4,true,false from public.navigation_menus m where m.key='footer'
on conflict do nothing;

-- CMS pages
with p as (
  insert into public.pages(slug,page_type,status,template_key,show_in_navigation,sort_order,published_at)
  values
   ('about','standard','published','default',true,1,now()),
   ('impact','standard','published','default',true,2,now()),
   ('contact','standard','published','default',true,3,now()),
   ('programmes','editorial_index','published','default',true,4,now()),
   ('stories','editorial_index','published','default',true,5,now()),
   ('kids-corner','standard','published','default',true,6,now()),
   ('donate','standard','published','default',true,7,now()),
   ('get-involved','standard','published','default',true,8,now()),
   ('privacy','policy','published','default',false,9,null),
   ('terms','policy','published','default',false,10,null),
   ('accessibility','standard','published','default',false,11,null),
   ('safeguarding','policy','published','default',false,12,null),
   ('404','standard','published','default',false,13,null)
  returning id, slug
)
insert into public.page_translations(page_id,locale,title,excerpt,seo_title,seo_description,canonical_url,body)
select p.id,'en',
 case p.slug
  when 'about' then 'About ISNESI'
  when 'impact' then 'Our Impact'
  when 'contact' then 'Contact Us'
  when 'programmes' then 'Our Programmes'
  when 'stories' then 'Stories & News'
  when 'kids-corner' then 'Kids'' Corner'
  when 'donate' then 'Donate'
  when 'get-involved' then 'Get Involved'
  when 'privacy' then 'Privacy Notice'
  when 'terms' then 'Terms of Service'
  when 'accessibility' then 'Accessibility Statement'
  when 'safeguarding' then 'Safeguarding Statement'
  else 'Page Not Found' end,
 case p.slug
  when 'about' then 'ISNESI works for children with disabilities and their families across Cameroon.'
  when 'impact' then 'See the figures behind our work, each approved and sourced.'
  when 'contact' then 'Get in touch with the ISNESI team.'
  when 'programmes' then 'Explore our programme areas: inclusive education, special needs support and more.'
  when 'stories' then 'Read the latest stories, news and announcements from our community.'
  when 'kids-corner' then 'Safe, age-appropriate learning resources for children.'
  when 'donate' then 'Support our work with a donation.'
  when 'get-involved' then 'Volunteer, partner or enquire about joining our mission.'
  when 'privacy' then 'How we collect, use and protect your personal information.'
  when 'terms' then 'Terms governing your use of this website.'
  when 'accessibility' then 'Our commitment to an accessible website for everyone.'
  when 'safeguarding' then 'Our safeguarding policy and procedures.'
  else 'The page you are looking for could not be found.' end,
 case p.slug
  when 'about' then 'About ISNESI | ISNESI'
  when 'impact' then 'Our Impact | ISNESI'
  when 'contact' then 'Contact Us | ISNESI'
  when 'programmes' then 'Our Programmes | ISNESI'
  when 'stories' then 'Stories & News | ISNESI'
  when 'kids-corner' then 'Kids'' Corner | ISNESI'
  when 'donate' then 'Donate | ISNESI'
  when 'get-involved' then 'Get Involved | ISNESI'
  when 'privacy' then 'Privacy Notice | ISNESI'
  when 'terms' then 'Terms of Service | ISNESI'
  when 'accessibility' then 'Accessibility Statement | ISNESI'
  when 'safeguarding' then 'Safeguarding Statement | ISNESI'
  else 'Page Not Found | ISNESI' end,
 case p.slug
  when 'about' then 'Learn about ISNESI, our mission and our work for children with disabilities in Cameroon.'
  when 'impact' then 'Approved impact figures published by ISNESI, each with a source and evidence link.'
  when 'contact' then 'Contact ISNESI by email, phone or through our enquiry form.'
  when 'programmes' then 'ISNESI programme areas: inclusive education, special needs support, social innovation, capacity building, advocacy and partnerships.'
  when 'stories' then 'Stories, news, announcements and policy notices from ISNESI.'
  when 'kids-corner' then 'Child-facing learning resources, reviewed for safeguarding before publication.'
  when 'donate' then 'Donate to ISNESI and support children with disabilities and their families.'
  when 'get-involved' then 'Ways to help ISNESI: volunteering, partnerships, enquiries and more.'
  when 'privacy' then 'ISNESI privacy notice: how we handle personal data.'
  when 'terms' then 'ISNESI terms of service for website use.'
  when 'accessibility' then 'ISNESI accessibility statement and WCAG conformance information.'
  when 'safeguarding' then 'ISNESI safeguarding policy, procedures and reporting channels.'
  else 'Page not found on the ISNESI website.' end,
 '/'||p.slug,
 jsonb_build_object('blocks',
  case p.slug
   when 'about' then '[{"type":"heading","text":"About ISNESI","level":2},{"type":"paragraph","text":"ISNESI is a Cameroonian organisation working for children with disabilities and their families. We believe every child deserves an education, dignity and the chance to thrive."},{"type":"paragraph","text":"Our work spans inclusive education, special needs support, social innovation, capacity building, advocacy and partnerships."}]'::jsonb
   when 'impact' then '[{"type":"heading","text":"Our Impact","level":2},{"type":"paragraph","text":"The figures below are approved by ISNESI leadership and published with sources so you can verify them."}]'::jsonb
   when 'contact' then '[{"type":"heading","text":"Contact Us","level":2},{"type":"paragraph","text":"Reach the ISNESI team by email, phone or through the enquiry form on this page."}]'::jsonb
   when 'programmes' then '[{"type":"heading","text":"Our Programmes","level":2},{"type":"paragraph","text":"Explore the programme areas that guide ISNESI work across Cameroon."}]'::jsonb
   when 'stories' then '[{"type":"heading","text":"Stories & News","level":2},{"type":"paragraph","text":"Read the latest stories, news and announcements from our community."}]'::jsonb
   when 'kids-corner' then '[{"type":"heading","text":"Kids Corner","level":2},{"type":"paragraph","text":"Safe, age-appropriate learning resources for children, reviewed before publication."}]'::jsonb
   when 'donate' then '[{"type":"heading","text":"Donate","level":2},{"type":"paragraph","text":"Your support helps us reach more children and families."}]'::jsonb
   when 'get-involved' then '[{"type":"heading","text":"Get Involved","level":2},{"type":"paragraph","text":"Volunteer, partner or enquire about joining the ISNESI mission."}]'::jsonb
   when 'privacy' then '[{"type":"heading","text":"Privacy Notice","level":2},{"type":"paragraph","text":"ISNESI respects your privacy and handles personal data in line with applicable law."}]'::jsonb
   when 'terms' then '[{"type":"heading","text":"Terms of Service","level":2},{"type":"paragraph","text":"These terms govern your use of the ISNESI website."}]'::jsonb
   when 'accessibility' then '[{"type":"heading","text":"Accessibility Statement","level":2},{"type":"paragraph","text":"ISNESI is committed to an accessible website for everyone, including people with disabilities."}]'::jsonb
   when 'safeguarding' then '[{"type":"heading","text":"Safeguarding Statement","level":2},{"type":"paragraph","text":"ISNESI has safeguarding policies and procedures to protect children and vulnerable adults."}]'::jsonb
   else '[{"type":"heading","text":"Page Not Found","level":2},{"type":"paragraph","text":"The page you are looking for could not be found."}]'::jsonb
  end)
from p;

-- Home page (CMS-managed, appears in /admin/pages just like /about)
with p as (
  insert into public.pages(slug,page_type,status,template_key,show_in_navigation,sort_order,published_at)
  values
   ('home','standard','published','default',true,0,now())
  returning id, slug
)
insert into public.page_translations(page_id,locale,title,excerpt,seo_title,seo_description,canonical_url,body)
select p.id,'en',
 'Home',
 'Every child can belong. Inclusive learning for children with disabilities.',
 'Home | ISNESI',
 'ISNESI home page — inclusive education, programmes, stories and ways to get involved for children with disabilities across Cameroon.',
 '/',
 jsonb_build_object('blocks',
  '[{"type":"heading","text":"Welcome to ISNESI","level":2},{"type":"paragraph","text":"Every child can belong. We help make learning welcoming and accessible for children with disabilities and other vulnerable children, alongside their families, schools and communities."}]'::jsonb
 )
from p;

-- Page sections for home page
insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'hero','text',1,true,
 jsonb_build_object('heading','Every child can belong.','text','We help make learning welcoming and accessible for children with disabilities and other vulnerable children, alongside their families, schools and communities. Because every child deserves the chance to shine.')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'tagline','text',2,true,
 jsonb_build_object('heading','We Leave No Child Behind.','text','Disability is part of human diversity.')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'growing-book','text',3,true,
 jsonb_build_object('heading','Every barrier removed is a child moving forward.','text','')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'who-we-are','text',4,true,
 jsonb_build_object('heading','Hello, we&apos;re ISNESI. We make room for every child to grow.','text','Inclusion is built with communities, not delivered to them. ISNESI works with children, families, educators and communities to build a more inclusive society. We focus on strengths, remove barriers and make participation possible, keeping each child&apos;s dignity at the centre.')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'vision','text',5,true,
 jsonb_build_object('heading','Our vision','text','An inclusive, equitable society where every child and person with a disability has equal access to quality education, opportunity, dignity and full participation in community life.')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'mission','text',6,true,
 jsonb_build_object('heading','Our mission','text','Promote inclusive and special needs education through innovative, accessible and community-driven solutions that help children with disabilities and other vulnerable children learn, thrive and participate fully.')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'support','text',7,true,
 jsonb_build_object('heading','Every contribution helps open a door.','text','Donations strengthen inclusive learning, practical support for children and families, and community-led solutions. Time, partnership and funding all count.')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'kids-corner','text',8,true,
 jsonb_build_object('heading','Welcome to the Kids&apos; Corner!','text','Stories, creative activities and learning games about friendship, kindness and inclusion, in a space made for children and reviewed for child safety.')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'how-we-work','blocks',9,true,
 jsonb_build_object('blocks',
  '[{"type":"heading","text":"How we work","level":2},{"type":"heading","text":"Inclusive education first","level":3},{"type":"paragraph","text":"Children with disabilities learn alongside their peers, with the support that makes participation real."},{"type":"heading","text":"Community-led delivery","level":3},{"type":"paragraph","text":"Families, schools and local organisations shape the work, so support continues after a project ends."},{"type":"heading","text":"Accountable and safe","level":3},{"type":"paragraph","text":"Safeguarding, consent and evidence are built into every programme, story and donation we receive."}]'::jsonb
 )
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'cta-band','text',10,true,
 jsonb_build_object('heading','Every child deserves a place to learn, belong and thrive.','text','Give your time, expertise or support to stand with ISNESI. We Leave No Child Behind.')
from public.pages p where p.slug='home'
on conflict do nothing;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'newsletter','text',11,true,
 jsonb_build_object('heading','Good news in your inbox','text','Occasional ISNESI updates, stories and opportunities to support inclusive education. No noise, unsubscribe anytime. We&apos;ll send a confirmation email before anything lands in your inbox.')
from public.pages p where p.slug='home'
on conflict do nothing;

-- Page sections for key pages
with ps as (
  insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
  select p.id,'hero','hero',1,true,
   jsonb_build_object('heading','Welcome to ISNESI','subheading','Working for children with disabilities across Cameroon.','cta_label','Get Involved','cta_href','/get-involved')
  from public.pages p where p.slug='about'
  returning id
)
select 1;

insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'intro','text',2,true,
 jsonb_build_object('heading','Who we are','text','ISNESI works in partnership with schools, communities, government and NGOs to extend the reach of inclusive practice.')
from public.pages p where p.slug='about'
on conflict do nothing;

-- About page: story content (vision + mission)
insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'story','blocks',3,true,
 jsonb_build_object('blocks',
  '[{"type":"heading","text":"Hello, we&apos;re ISNESI. We make room for every child to grow.","level":2},{"type":"paragraph","text":"ISNESI — Inclusive Special Needs Education &amp; Social Innovation — works with children, families, educators and communities to build a more inclusive society. We focus on strengths, remove barriers and make participation possible, keeping each child&apos;s dignity at the centre."},{"type":"heading","text":"Our vision","level":3},{"type":"paragraph","text":"An inclusive, equitable society where every child and person with a disability has equal access to quality education, opportunity, dignity and full participation in community life."},{"type":"heading","text":"Our mission","level":3},{"type":"paragraph","text":"Promote inclusive and special needs education through innovative, accessible and community-driven solutions that help children with disabilities and other vulnerable children learn, thrive and participate fully."}]'::jsonb
 )
from public.pages p where p.slug='about'
on conflict do nothing;

-- About page: values (what guides us)
insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'values','blocks',4,true,
 jsonb_build_object('blocks',
  '[{"type":"heading","text":"What guides us","level":2},{"type":"heading","text":"Inclusion","level":3},{"type":"paragraph","text":"Children with disabilities learn alongside their peers, with the support that makes participation real."},{"type":"heading","text":"Dignity","level":3},{"type":"paragraph","text":"Every child is treated as a person with strengths. Disability is part of human diversity, not a barrier to belonging."},{"type":"heading","text":"Community-led","level":3},{"type":"paragraph","text":"Families, schools and local organisations shape the work, so support continues long after a project ends."},{"type":"heading","text":"Learning first","level":3},{"type":"paragraph","text":"Accessible, inclusive education sits at the centre of everything we do."},{"type":"heading","text":"Safeguarding","level":3},{"type":"paragraph","text":"Child safety comes first: review and clearance are required before anything about a child is published."},{"type":"heading","text":"Partnership","level":3},{"type":"paragraph","text":"We work with government, schools, communities and other organisations to extend reach and share learning."}]'::jsonb
 )
from public.pages p where p.slug='about'
on conflict do nothing;

-- About page: call to action
insert into public.page_sections(page_id,section_key,section_type,sort_order,is_enabled,config)
select p.id,'cta','text',5,true,
 jsonb_build_object('heading','Stand with children who deserve every chance to shine.','text','Volunteer, partner or give what you can to support inclusive education. We Leave No Child Behind.')
from public.pages p where p.slug='about'
on conflict do nothing;

-- Categories
with c as (
  insert into public.categories(key)
  values ('education'),('health'),('advocacy'),('community'),('innovation'),('stories')
  returning id, key
)
insert into public.category_translations(category_id,locale,label)
select c.id,'en',
 case c.key
  when 'education' then 'Education'
  when 'health' then 'Health & Wellbeing'
  when 'advocacy' then 'Advocacy & Rights'
  when 'community' then 'Community'
  when 'innovation' then 'Innovation'
  else 'Stories' end
from c
on conflict (category_id,locale) do nothing;

-- Tags
with t as (
  insert into public.tags(key)
  values ('disability'),('inclusion'),('education'),('teachers'),('parents'),('technology'),('policy'),('events')
  returning id, key
)
insert into public.tag_translations(tag_id,locale,label)
select t.id,'en',
 case t.key
  when 'disability' then 'Disability'
  when 'inclusion' then 'Inclusion'
  when 'education' then 'Education'
  when 'teachers' then 'Teachers'
  when 'parents' then 'Parents'
  when 'technology' then 'Technology'
  when 'policy' then 'Policy'
  else 'Events' end
from t
on conflict (tag_id,locale) do nothing;

-- Content items (stories, news, announcements, policies)
with ci as (
  insert into public.content_items(content_type,slug,status,author_id,reviewer_id,published_at,featured,allow_comments)
  values
   ('story','new-inclusive-classrooms-opens-in-yaounde','published',null,null,now() - interval '10 days',true,true),
   ('news','teacher-training-workshop-march','published',null,null,now() - interval '7 days',false,true),
   ('announcement','capacity-building-programme-launch','published',null,null,now() - interval '5 days',false,false),
   ('policy','child-safeguarding-policy-update','published',null,null,now() - interval '3 days',false,false),
   ('story','assistive-device-pilot-success','draft',null,null,null,false,true),
   ('news','community-dialogue-on-disability-rights','in_review',null,null,null,false,true)
  returning id, slug, status
)
insert into public.content_translations(content_id,locale,title,excerpt,body,seo_title,seo_description)
select ci.id,'en',
 case ci.slug
  when 'new-inclusive-classrooms-opens-in-yaounde' then 'New Inclusive Classrooms Open in Yaounde'
  when 'teacher-training-workshop-march' then 'Teacher Training Workshop Held in March'
  when 'capacity-building-programme-launch' then 'Capacity Building Programme Launches'
  when 'child-safeguarding-policy-update' then 'Child Safeguarding Policy Updated'
  when 'assistive-device-pilot-success' then 'Assistive Device Pilot Shows Promise'
  else 'Community Dialogue on Disability Rights' end,
 case ci.slug
  when 'new-inclusive-classrooms-opens-in-yaounde' then 'A new block of inclusive classrooms has opened, welcoming children with disabilities into mainstream education.'
  when 'teacher-training-workshop-march' then 'Twenty teachers completed inclusive practice training in Yaounde last month.'
  when 'capacity-building-programme-launch' then 'ISNESI is launching a new capacity-building programme for schools and communities.'
  when 'child-safeguarding-policy-update' then 'The safeguarding policy has been reviewed and strengthened following consultation.'
  when 'assistive-device-pilot-success' then 'A pilot of low-cost assistive devices has shown promising early results.'
  else 'Community leaders met to discuss disability rights and inclusion.' end,
 jsonb_build_object('blocks',
  case ci.slug
   when 'new-inclusive-classrooms-opens-in-yaounde' then '[{"type":"heading","text":"New Inclusive Classrooms Open in Yaounde","level":2},{"type":"paragraph","text":"ISNESI has opened a new block of inclusive classrooms in Yaounde, designed to welcome children with disabilities into mainstream education alongside their peers."},{"type":"paragraph","text":"The classrooms feature adapted furniture, accessible learning materials and teachers trained in inclusive classroom practice."}]'::jsonb
   when 'teacher-training-workshop-march' then '[{"type":"heading","text":"Teacher Training Workshop Held in March","level":2},{"type":"paragraph","text":"Twenty teachers from across the region completed a three-day inclusive practice workshop organised by ISNESI in March."},{"type":"list","items":["Classroom adaptations","Differentiated instruction","Assistive technology basics"],"ordered":true}]'::jsonb
   when 'capacity-building-programme-launch' then '[{"type":"heading","text":"Capacity Building Programme Launches","level":2},{"type":"paragraph","text":"ISNESI is launching a new capacity-building programme to strengthen teacher and caregiver skills across partner schools."}]'::jsonb
   when 'child-safeguarding-policy-update' then '[{"type":"heading","text":"Child Safeguarding Policy Updated","level":2},{"type":"paragraph","text":"ISNESI has reviewed and strengthened its child safeguarding policy following consultation with staff, partners and communities."}]'::jsonb
   when 'assistive-device-pilot-success' then '[{"type":"heading","text":"Assistive Device Pilot Shows Promise","level":2},{"type":"paragraph","text":"A pilot of low-cost assistive devices has shown promising early results, with devices co-designed with children and families."}]'::jsonb
   else '[{"type":"heading","text":"Community Dialogue on Disability Rights","level":2},{"type":"paragraph","text":"Community leaders, local government representatives and disability advocates met for a dialogue on disability rights and inclusion."}]'::jsonb
  end),
 case ci.slug
  when 'new-inclusive-classrooms-opens-in-yaounde' then 'New Inclusive Classrooms Open in Yaounde | ISNESI'
  when 'teacher-training-workshop-march' then 'Teacher Training Workshop Held in March | ISNESI'
  when 'capacity-building-programme-launch' then 'Capacity Building Programme Launches | ISNESI'
  when 'child-safeguarding-policy-update' then 'Child Safeguarding Policy Updated | ISNESI'
  when 'assistive-device-pilot-success' then 'Assistive Device Pilot Shows Promise | ISNESI'
  else 'Community Dialogue on Disability Rights | ISNESI' end,
 case ci.slug
  when 'new-inclusive-classrooms-opens-in-yaounde' then 'Inclusive classrooms have opened in Yaounde, welcoming children with disabilities into mainstream education.'
  when 'teacher-training-workshop-march' then 'Twenty teachers completed inclusive practice training in Yaounde last month.'
  when 'capacity-building-programme-launch' then 'ISNESI is launching a new capacity-building programme for schools and communities.'
  when 'child-safeguarding-policy-update' then 'The ISNESI child safeguarding policy has been reviewed and strengthened.'
  when 'assistive-device-pilot-success' then 'A pilot of low-cost assistive devices has shown promising early results.'
  else 'Community leaders met to discuss disability rights and inclusion.' end
from ci;

-- Content approvals for published/story items
insert into public.content_approvals(content_id,revision_id,reviewer_id,decision,note,decided_at)
select ci.id, cr.id, (select id from auth.users order by created_at limit 1),'approved','Approved for publication.',cr.created_at
from public.content_items ci
join public.content_revisions cr on cr.content_id = ci.id
where ci.status in ('published','approved')
and cr.revision_no = 1
and exists (select 1 from auth.users)
on conflict do nothing;

-- Content categories and tags
insert into public.content_categories(content_id,category_id)
select ci.id, c.id
from public.content_items ci
join public.categories c on c.key = 'education'
where ci.slug = 'new-inclusive-classrooms-opens-in-yaounde'
on conflict do nothing;

insert into public.content_categories(content_id,category_id)
select ci.id, c.id
from public.content_items ci
join public.categories c on c.key = 'advocacy'
where ci.slug = 'community-dialogue-on-disability-rights'
on conflict do nothing;

insert into public.content_tags(content_id,tag_id)
select ci.id, t.id
from public.content_items ci
join public.tags t on t.key in ('disability','inclusion','education')
where ci.slug = 'new-inclusive-classrooms-opens-in-yaounde'
on conflict do nothing;

insert into public.content_tags(content_id,tag_id)
select ci.id, t.id
from public.content_items ci
join public.tags t on t.key in ('teachers','education')
where ci.slug = 'teacher-training-workshop-march'
on conflict do nothing;

-- Content relationships
insert into public.content_relationships(source_id,target_id,relationship)
select s.id, t.id, 'related'
from public.content_items s
join public.content_items t on t.slug = 'teacher-training-workshop-march'
where s.slug = 'new-inclusive-classrooms-opens-in-yaounde'
on conflict do nothing;

-- Partners
with pr as (
  insert into public.partners(name,relationship_type,website_url,logo_media_id,approval_status,public_visible,approved_by,approved_at)
  values
   ('Ministry of Social Affairs','government','https://minsocial.cm',null,'approved',true,(select id from auth.users order by created_at limit 1),now() - interval '60 days'),
   ('Cameroon Baptist Convention','ngo','https://cbchealthservices.org',null,'approved',true,(select id from auth.users order by created_at limit 1),now() - interval '45 days'),
   ('UNICEF Cameroon','un_agency','https://unicef.org/cameroon',null,'approved',true,(select id from auth.users order by created_at limit 1),now() - interval '30 days'),
   ('Local Innovators Network','community','https://localinnovators.cm',null,'pending',false,null,null),
   ('Tech for All Foundation','foundation','https://techforall.cm',null,'rejected',false,null,null)
  returning id, name
)
insert into public.partner_translations(partner_id,locale,description)
select pr.id,'en',
 case pr.name
  when 'Ministry of Social Affairs' then 'Government partner supporting inclusive education policy and implementation.'
  when 'Cameroon Baptist Convention' then 'NGO partner delivering health and education services to children with disabilities.'
  when 'UNICEF Cameroon' then 'UN agency partner supporting child rights and inclusive programming.'
  when 'Local Innovators Network' then 'Community network of local innovators developing assistive solutions.'
  else 'Foundation supporting technology access for persons with disabilities.' end
from pr;

-- Media assets
with ma as (
  insert into public.media_assets(bucket_id,object_path,file_name,mime_type,byte_size,width,height,alt_text,caption,credit,rights_status,rights_reference,consent_reference,safeguarding_reviewed,uploaded_by)
  values
   ('public-media','uploads/2026/hero-classroom.jpg','hero-classroom.jpg','image/jpeg',245760,1600,1067,'Children learning together in a bright classroom','Representative inclusive classroom image','Unsplash','licensed','Unsplash License - https://unsplash.com/license',null,true,(select id from auth.users order by created_at limit 1)),
   ('public-media','uploads/2026/teacher-workshop.jpg','teacher-workshop.jpg','image/jpeg',512000,1600,1067,'Teachers gathered for a professional learning session','Representative teacher training image','Unsplash','licensed','Unsplash License - https://unsplash.com/license',null,true,(select id from auth.users order by created_at limit 1)),
   ('public-media','uploads/2026/assistive-device.jpg','assistive-device.jpg','image/jpeg',184320,1600,1067,'A learner using accessible educational materials','Representative assistive-learning image','Unsplash','licensed','Unsplash License - https://unsplash.com/license',null,true,(select id from auth.users order by created_at limit 1)),
   ('public-media','uploads/2026/partner-logo-unicef.png','partner-logo-unicef.png','image/png',98304,500,500,'UNICEF Cameroon logo','UNICEF partner logo','UNICEF','owned','UNICEF-brand-2026',null,true,(select id from auth.users order by created_at limit 1)),
   ('public-media','uploads/2026/kids-storybook.pdf','kids-storybook.pdf','application/pdf',1048576,null,null,'Kids storybook cover','Downloadable storybook for children','ISNESI','owned','ISNESI-2026-003',null,true,(select id from auth.users order by created_at limit 1)),
   ('public-media','uploads/2026/pending-asset.jpg','pending-asset.jpg','image/jpeg',51200,800,600,'Pending rights review','Asset awaiting rights clearance','Photographer Name','pending',null,null,false,(select id from auth.users order by created_at limit 1)),
   ('public-media','uploads/2026/expired-asset.jpg','expired-asset.jpg','image/jpeg',51200,800,600,'Expired rights asset','Asset with expired usage rights','Stock Provider','expired','license-2025-expired',null,false,(select id from auth.users order by created_at limit 1))
  returning id, object_path
)
insert into public.media_usage(media_id,entity_type,entity_id,usage_role)
select ma.id,'programme',p.id,'featured_image'
from ma join public.programmes p on p.key = 'inclusive-education'
where ma.object_path = 'uploads/2026/hero-classroom.jpg'
on conflict do nothing;

insert into public.media_usage(media_id,entity_type,entity_id,usage_role)
select ma.id,'content_item',ci.id,'inline_image'
from public.media_assets ma
join public.content_items ci on ci.slug = 'new-inclusive-classrooms-opens-in-yaounde'
where ma.object_path = 'uploads/2026/teacher-workshop.jpg'
on conflict do nothing;

-- General enquiries
with ge as (
  insert into public.general_enquiries(enquiry_type,full_name,email,phone,message,status,assigned_to,source,consent_to_contact,created_at,updated_at,closed_at)
  values
   ('volunteer','Amina Doumbia','amina@example.cm','+237 6 77 77 77 77','I would like to volunteer with ISNESI. I am a teacher with experience in inclusive education.','triaged',(select id from auth.users order by created_at limit 1),'website',true,now() - interval '5 days',now() - interval '2 days',null),
   ('partnership','Jean-Pierre Nkoudou','jp@ngo-partner.cm','+237 6 88 88 88 88','Our organisation would like to explore a partnership with ISNESI on community outreach.','assigned',(select id from auth.users order by created_at limit 1),'website',true,now() - interval '3 days',now() - interval '1 day',null),
   ('contact','Grace Mbala','grace@example.cm','+237 6 99 99 99 99','Please send me more information about your programmes for children with disabilities.','new',null,'website',true,now() - interval '1 day',now() - interval '1 day',null),
   ('media','Samuel Essola','s.essola@news.cm','+237 6 11 11 11 11','I am a journalist seeking an interview about ISNESI impact figures.','in_progress',null,'website',true,now() - interval '12 hours',now() - interval '12 hours',null),
   ('other','Anonymous','','','General enquiry about services.','spam',null,'website',false,now() - interval '2 days',now() - interval '2 days',now() - interval '1 day')
  returning id, enquiry_type, created_at
)
insert into public.enquiry_notes(enquiry_id,author_id,note,created_at)
select ge.id,(select id from auth.users order by created_at limit 1),
 case ge.enquiry_type
  when 'volunteer' then 'Volunteer enquiry received. Teacher with inclusive education experience. Follow up with volunteer coordinator.'
  when 'partnership' then 'Partnership enquiry from local NGO. Assigned to partnerships lead.'
  when 'contact' then 'Information request about programmes. Brochure sent by email.'
  when 'media' then 'Journalist interview request. Being coordinated with communications.'
  else 'Spam enquiry. No consent to contact.' end,
 ge.created_at - interval '1 hour'
from ge;

-- Donation campaigns
with dc as (
  insert into public.donation_campaigns(key,is_active,starts_at,ends_at)
  values
   ('annual-appeal-2026',true,now() - interval '90 days',now() + interval '90 days'),
   ('emergency-response-2026',true,now() - interval '30 days',now() + interval '60 days'),
   ('year-end-giving',false,now() - interval '120 days',now() - interval '30 days')
  returning id, key
)
insert into public.donation_campaign_translations(campaign_id,locale,title,description)
select dc.id,'en',
 case dc.key
  when 'annual-appeal-2026' then 'Annual Appeal 2026'
  when 'emergency-response-2026' then 'Emergency Response 2026'
  else 'Year-End Giving' end,
 case dc.key
  when 'annual-appeal-2026' then 'Support ISNESI work across Cameroon in 2026.'
  when 'emergency-response-2026' then 'Emergency funds for urgent needs in partner communities.'
  else 'Year-end giving campaign (concluded).' end
from dc;

-- Donations
with dn as (
  insert into public.donations(public_reference,donor_name,donor_email,amount_minor,currency,donation_type,campaign_id,payment_status,provider_key,provider_transaction_id,is_anonymous,receipt_number,paid_at,created_at)
  values
   ('DON-2026-ABCD1234','Marie Kamga','marie@example.cm',50000,'XAF','one_time',(select id from public.donation_campaigns where key='annual-appeal-2026'),'succeeded','mobile_money','MTN-2026-001',false,'RCPT-2026-0001',now() - interval '45 days',now() - interval '45 days'),
   ('DON-2026-EFGH5678','Jean Dupont','jean@example.cm',100000,'XAF','one_time',(select id from public.donation_campaigns where key='emergency-response-2026'),'succeeded','card','CARD-2026-002',false,'RCPT-2026-0002',now() - interval '30 days',now() - interval '30 days'),
   ('DON-2026-IJKL9012','Anonymous Donor',null,25000,'XAF','recurring',(select id from public.donation_campaigns where key='annual-appeal-2026'),'pending',null,null,true,null,null,now() - interval '15 days'),
   ('DON-2026-MNOP3456','Sarah Nkeng','sarah@example.cm',75000,'XAF','one_time',(select id from public.donation_campaigns where key='year-end-giving'),'failed','mobile_money','MTN-2026-003',false,null,null,now() - interval '10 days')
  returning id
)
select 1 from dn;

-- Newsletter subscribers
with ns as (
  insert into public.newsletter_subscribers(email,full_name,status,locale,confirmed_at,unsubscribed_at,created_at)
  values
   ('alice@example.cm','Alice Nkeng','subscribed','en',now() - interval '60 days',null,now() - interval '60 days'),
   ('bob@example.cm','Bob Muna','subscribed','en',now() - interval '45 days',null,now() - interval '45 days'),
   ('carol@example.cm','Carol Essola','pending','en',null,null,now() - interval '7 days'),
   ('david@example.cm','David Tchia','unsubscribed','en',now() - interval '90 days',now() - interval '5 days',now() - interval '90 days'),
   ('eve@example.cm','Eve Fouda','suppressed','fr',null,null,now() - interval '120 days')
  returning id, status
)
insert into public.newsletter_consents(subscriber_id,status,source,policy_version,recorded_at)
select ns.id,
 case ns.status
  when 'subscribed' then 'granted'::public.consent_status
  when 'pending' then 'granted'::public.consent_status
  when 'unsubscribed' then 'withdrawn'::public.consent_status
  else 'withdrawn'::public.consent_status end,
 'website','1.0',
 case ns.status
  when 'subscribed' then now() - interval '60 days'
  when 'pending' then now() - interval '7 days'
  when 'unsubscribed' then now() - interval '5 days'
  else now() - interval '5 days' end
from ns;

-- Newsletter campaigns
insert into public.newsletter_campaigns(name,subject,body,status,scheduled_at,sent_at,created_by,created_at)
values
 ('Welcome Series','Welcome to ISNESI','{"blocks":[{"type":"paragraph","text":"Welcome to the ISNESI community."}]}','sent',now() - interval '50 days',now() - interval '50 days',(select id from auth.users order by created_at limit 1),now() - interval '50 days'),
 ('Impact Update Q2','Your Impact This Quarter','{"blocks":[{"type":"paragraph","text":"See the impact figures from Q2."}]}','draft',null,null,(select id from auth.users order by created_at limit 1),now() - interval '10 days');

-- Kids resources
with kr as (
  insert into public.kids_resources(resource_type,status,min_age,max_age,is_featured,safeguarding_approved,created_by,created_at,updated_at)
  values
   ('story','published',6,10,true,true,(select id from auth.users order by created_at limit 1),now() - interval '40 days',now() - interval '40 days'),
   ('activity','published',8,12,false,true,(select id from auth.users order by created_at limit 1),now() - interval '30 days',now() - interval '30 days'),
   ('game','draft',5,9,false,false,(select id from auth.users order by created_at limit 1),now() - interval '5 days',now() - interval '5 days'),
   ('video','published',10,14,false,true,(select id from auth.users order by created_at limit 1),now() - interval '20 days',now() - interval '20 days'),
   ('download','in_review',6,11,false,false,(select id from auth.users order by created_at limit 1),now() - interval '3 days',now() - interval '3 days')
  returning id, resource_type
)
insert into public.kids_resource_translations(resource_id,locale,title,description,content)
select kr.id,'en',
 case kr.resource_type
  when 'story' then 'The Inclusive Classroom'
  when 'activity' then 'Build Your Own Communication Board'
  when 'game' then 'Emotion Matching Game'
  when 'video' then 'How Hearing Aids Work'
  else 'Accessible Playground Guide' end,
 case kr.resource_type
  when 'story' then 'A story about a child with a disability joining an inclusive classroom.'
  when 'activity' then 'A hands-on activity to build a picture communication board.'
  when 'game' then 'A game to help children recognise and name emotions.'
  when 'video' then 'An animated video explaining hearing aids for children.'
  else 'A guide to making playgrounds accessible for all children.' end,
 jsonb_build_object('blocks',
  case kr.resource_type
   when 'story' then '[{"type":"paragraph","text":"Every child belongs in the classroom."}]'::jsonb
   when 'activity' then '[{"type":"paragraph","text":"Gather pictures, cardboard and glue to build your board."}]'::jsonb
   when 'game' then '[{"type":"paragraph","text":"Match the face to the feeling."}]'::jsonb
   when 'video' then '[{"type":"paragraph","text":"Watch and learn how hearing aids help."}]'::jsonb
   else '[{"type":"paragraph","text":"Tips for accessible play spaces."}]'::jsonb
  end)
from kr;

-- Impact metrics
insert into public.impact_metrics(key,label,value,unit,currency,description,source_note,evidence_url,reporting_period,sort_order,is_published,approved_at,created_by,updated_by)
values
 ('children-reached','Children reached',1250,'count',null,'Children with disabilities and families reached through ISNESI programmes in 2026.','Programme monitoring and attendance records','https://isnesi.cm/reports/2026','2026',1,true,now() - interval '30 days',(select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1)),
 ('teachers-trained','Teachers trained',84,'count',null,'Teachers trained in inclusive classroom practice during 2026.','Training attendance registers','https://isnesi.cm/reports/2026-training','2026',2,true,now() - interval '25 days',(select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1)),
 ('classrooms-adapted','Classrooms adapted',12,'count',null,'Mainstream classrooms adapted for inclusive education in partner schools.','School infrastructure audit','https://isnesi.cm/reports/2026-infrastructure','2026',3,true,now() - interval '20 days',(select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1)),
 ('funds-raised','Funds raised',15000000,'currency','XAF','Funds raised through donations and grants in 2026.','Finance reconciliation records','https://isnesi.cm/reports/2026-finance','2026',4,true,now() - interval '15 days',(select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1)),
 ('illustrative-figure','Illustrative figure (not public)',42,'count',null,'This figure is drafted but not yet approved for publication.','Internal working draft','https://isnesi.cm/internal/draft','2026',5,false,null,(select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1))
on conflict (key) do nothing;

-- ========================================================================
-- CENTER: ISNESI Dchange Center (West Region, Cameroon) — the only center
-- ========================================================================

insert into public.centers(name, slug, address, city, phone, email, website_url, opening_hours, description, public_visible)
values
 ('ISNESI Dchange Center','dchange-center','Dchange, West Region','Dchange','+237 6 50 12 34 56','dchange@isnesi.cm','https://isnesi.cm/dchange','Mon-Fri 8:00-17:00, Sat 8:00-12:00','ISNESI''s center in Dchange, West Region, Cameroon. Providing inclusive education assessments, therapy referrals, psychosocial support and family guidance for children with disabilities and their families in the West Region.',true)
on conflict (slug) do nothing;

insert into public.center_translations(center_id,locale,description)
select c.id,'en','ISNESI''s center in Dchange, West Region, Cameroon. Providing inclusive education assessments, therapy referrals, psychosocial support and family guidance for children with disabilities and their families in the West Region. The center welcomes children, parents and educators Monday to Friday, with a half-day Saturday clinic.'
from public.centers c
where c.slug = 'dchange-center'
on conflict (center_id,locale) do nothing;

-- ========================================================================
-- MEDIA ASSETS for the Dchange center
-- (Admin uploads the actual image/video files through /admin/media;
--  these records establish the relationships and placeholder paths.)
-- ========================================================================

insert into public.media_assets(
  bucket_id, object_path, file_name, mime_type, byte_size, width, height,
  alt_text, caption, credit, rights_status, rights_reference, consent_reference,
  safeguarding_reviewed, uploaded_by
)
values
 ('public-media','center/dchange/cover-building.jpg','cover-building.jpg','image/jpeg',null,1200,800,
  'ISNESI Dchange Center main building exterior','Cover photo of the Dchange center building','ISNESI Media Team','owned',null,null,true,
  (select id from auth.users order by created_at limit 1)),
 ('public-media','center/dchange/classroom-1.jpg','classroom-1.jpg','image/jpeg',null,1200,800,
  'Inclusive classroom at Dchange center','Classroom with accessible learning materials','ISNESI Media Team','owned',null,null,true,
  (select id from auth.users order by created_at limit 1)),
 ('public-media','center/dchange/classroom-2.jpg','classroom-2.jpg','image/jpeg',null,1200,800,
  'Children learning in small groups','Small group learning session','ISNESI Media Team','owned',null,null,true,
  (select id from auth.users order by created_at limit 1)),
 ('public-media','center/dchange/therapy-room.jpg','therapy-room.jpg','image/jpeg',null,1200,800,
  'Therapy and assessment room','Therapy room with assessment equipment','ISNESI Media Team','owned',null,null,true,
  (select id from auth.users order by created_at limit 1)),
 ('public-media','center/dchange/outdoor-play.jpg','outdoor-play.jpg','image/jpeg',null,1200,800,
  'Outdoor play area','Accessible outdoor play space','ISNESI Media Team','owned',null,null,true,
  (select id from auth.users order by created_at limit 1)),
 ('public-media','center/dchange/staff-team.jpg','staff-team.jpg','image/jpeg',null,1200,800,
  'Dchange center staff team','Therapists, teachers and family support staff','ISNESI Media Team','owned',null,null,true,
  (select id from auth.users order by created_at limit 1)),
 ('public-media','center/dchange/parent-meeting.jpg','parent-meeting.jpg','image/jpeg',null,1200,800,
  'Parent support group meeting','Monthly parent support group session','ISNESI Media Team','owned',null,null,true,
  (select id from auth.users order by created_at limit 1)),
 ('public-media','center/dchange/center-video.mp4','center-video.mp4','video/mp4',null,null,null,
  'Welcome to ISNESI Dchange Center','Short welcome video for the Dchange center','ISNESI Media Team','owned',null,null,true,
  (select id from auth.users order by created_at limit 1))
on conflict (object_path) do nothing;

-- Link media assets to the center via center_media
insert into public.center_media(center_id, media_asset_id, caption, sort_order, is_cover, media_type)
select c.id, m.id,
  case m.object_path
   when 'center/dchange/cover-building.jpg' then 'Main entrance of the ISNESI Dchange Center'
   when 'center/dchange/classroom-1.jpg' then 'Inclusive classroom with adaptive seating'
   when 'center/dchange/classroom-2.jpg' then 'Small group learning session'
   when 'center/dchange/therapy-room.jpg' then 'Therapy and assessment room'
   when 'center/dchange/outdoor-play.jpg' then 'Accessible outdoor play space'
   when 'center/dchange/staff-team.jpg' then 'Dchange center staff team'
   when 'center/dchange/parent-meeting.jpg' then 'Parent support group meeting'
   when 'center/dchange/center-video.mp4' then 'Welcome video for the Dchange center'
  end,
  case m.object_path
   when 'center/dchange/cover-building.jpg' then 1
   when 'center/dchange/classroom-1.jpg' then 2
   when 'center/dchange/classroom-2.jpg' then 3
   when 'center/dchange/therapy-room.jpg' then 4
   when 'center/dchange/outdoor-play.jpg' then 5
   when 'center/dchange/staff-team.jpg' then 6
   when 'center/dchange/parent-meeting.jpg' then 7
   when 'center/dchange/center-video.mp4' then 8
  end,
  case m.object_path
   when 'center/dchange/cover-building.jpg' then true
   else false
  end,
  case m.object_path
   when 'center/dchange/center-video.mp4' then 'video'
   else 'image'
  end
from public.centers c
cross join public.media_assets m
where c.slug = 'dchange-center'
  and m.object_path like 'center/dchange/%'
on conflict (center_id, media_asset_id) do nothing;

-- ========================================================================
-- PAGES with media blocks (public pages driven by CMS)
-- ========================================================================

insert into public.pages(slug, page_type, status, show_in_navigation, sort_order, published_at, created_by, updated_by)
values
 ('home','landing','published',true,1,now() - interval '60 days',
  (select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1)),
 ('about','standard','published',true,2,now() - interval '55 days',
  (select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1)),
 ('programmes','standard','published',true,3,now() - interval '50 days',
  (select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1)),
 ('contact','standard','published',true,4,now() - interval '45 days',
  (select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1)),
 ('centers','standard','published',true,5,now() - interval '40 days',
  (select id from auth.users order by created_at limit 1),(select id from auth.users order by created_at limit 1))
on conflict (slug) do nothing;

-- Home page sections with media blocks
insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config, created_at)
select p.id,'home-hero','hero',1,true,
 jsonb_build_object(
   'blocks', jsonb_build_array(
     jsonb_build_object('type','heading','text','Every child belongs','level',2),
     jsonb_build_object('type','paragraph','text','ISNESI works in the West Region of Cameroon so that children with disabilities can learn, belong and thrive in their own communities.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/cover-building.jpg' limit 1),'altText','ISNESI Dchange Center building','caption','The Dchange Center welcomes children and families every weekday.'),
     jsonb_build_object('type','callout','text','We Leave No Child Behind.')
   )
 ),now()
from public.pages p where p.slug='home'
on conflict (page_id,section_key) do nothing;

insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config, created_at)
select p.id,'home-centers','grid',2,true,
 jsonb_build_object(
   'heading','Visit Our Center',
   'text','The ISNESI Dchange Center in the West Region provides inclusive education assessments, therapy referrals and family support.',
   'blocks', jsonb_build_array(
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/classroom-1.jpg' limit 1),'altText','Classroom at Dchange Center','caption','Inclusive classroom with adaptive seating.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/outdoor-play.jpg' limit 1),'altText','Outdoor play area','caption','Accessible outdoor play space for all children.')
   )
 ),now()
from public.pages p where p.slug='home'
on conflict (page_id,section_key) do nothing;

-- About page with media
insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config, created_at)
select p.id,'about-hero','hero',1,true,
 jsonb_build_object(
   'blocks', jsonb_build_array(
     jsonb_build_object('type','heading','text','Who we are','level',2),
     jsonb_build_object('type','paragraph','text','ISNESI — Inclusive Support for Needs and Education — works with children, families, educators and communities to build a more inclusive society.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/staff-team.jpg' limit 1),'altText','ISNESI staff team','caption','Our therapists, teachers and family support staff at the Dchange Center.'),
     jsonb_build_object('type','callout','text','Disability is part of human diversity, not a barrier to belonging.')
   )
 ),now()
from public.pages p where p.slug='about'
on conflict (page_id,section_key) do nothing;

-- Contact page with center media
insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config, created_at)
select p.id,'contact-center','grid',1,true,
 jsonb_build_object(
   'heading','Visit the Dchange Center',
   'text','Come and visit us at our center in Dchange, West Region. We are here to support your family.',
   'blocks', jsonb_build_array(
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/cover-building.jpg' limit 1),'altText','Dchange Center entrance','caption','Find us in Dchange, West Region, Cameroon.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/parent-meeting.jpg' limit 1),'altText','Parent support group','caption','Monthly parent support group meetings.')
   )
 ),now()
from public.pages p where p.slug='contact'
on conflict (page_id,section_key) do nothing;

-- Centers page (CMS-managed)
insert into public.page_sections(page_id, section_key, section_type, sort_order, is_enabled, config, created_at)
select p.id,'centers-intro','hero',1,true,
 jsonb_build_object(
   'blocks', jsonb_build_array(
     jsonb_build_object('type','heading','text','Our center','level',2),
     jsonb_build_object('type','paragraph','text','The ISNESI Dchange Center is our physical location in the West Region of Cameroon, where children with disabilities and their families receive inclusive education assessments, therapy referrals and support.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/cover-building.jpg' limit 1),'altText','Dchange Center','caption','ISNESI Dchange Center — open to the community.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/classroom-2.jpg' limit 1),'altText','Learning at the center','caption','Small group learning sessions.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/therapy-room.jpg' limit 1),'altText','Therapy room','caption','Professional assessment and therapy space.')
   )
 ),now()
from public.pages p where p.slug='centers'
on conflict (page_id,section_key) do nothing;

-- Page translations
insert into public.page_translations(page_id,locale,title,excerpt,seo_title,seo_description,body)
select p.id,'en',
 case p.slug
  when 'home' then 'Home'
  when 'about' then 'About ISNESI'
  when 'programmes' then 'Programmes'
  when 'contact' then 'Contact Us'
  when 'centers' then 'Our Center'
   else initcap(replace(p.slug, '-', ' '))
 end,
 case p.slug
  when 'home' then 'ISNESI — Inclusive education for every child'
  when 'about' then 'Who we are and why we exist'
  when 'programmes' then 'Our programme areas'
  when 'contact' then 'Get in touch with the ISNESI team'
  when 'centers' then 'Visit our Dchange center'
   else 'Information about ' || initcap(replace(p.slug, '-', ' '))
 end,
 case p.slug
  when 'home' then 'Home | ISNESI'
  when 'about' then 'About ISNESI | Inclusive Support for Needs and Education'
  when 'programmes' then 'Programmes | ISNESI'
  when 'contact' then 'Contact | ISNESI'
  when 'centers' then 'Our Center | ISNESI'
   else initcap(replace(p.slug, '-', ' ')) || ' | ISNESI'
 end,
 case p.slug
  when 'home' then 'ISNESI works in the West Region of Cameroon so children with disabilities can learn, belong and thrive.'
  when 'about' then 'ISNESI exists so children with disabilities can learn, belong and thrive in their own communities.'
  when 'programmes' then 'Explore ISNESI programme areas: inclusive education, special needs support and more.'
  when 'contact' then 'Contact the ISNESI team in Dchange, West Region, Cameroon.'
  when 'centers' then 'Visit the ISNESI Dchange Center for inclusive education assessments and family support.'
   else 'Learn more about ' || initcap(replace(p.slug, '-', ' ')) || ' at ISNESI.'
 end,
 '{}'::jsonb
from public.pages p
on conflict (page_id,locale) do nothing;

-- ========================================================================
-- PARTNERS
-- ========================================================================

insert into public.partners(name, relationship_type, website_url, logo_media_id, approval_status, public_visible, approved_by, approved_at)
select
 'West Region Education Board','Implementing partner','https://westregion-edu.cm',null,'approved',true,
 (select id from auth.users order by created_at limit 1),now() - interval '30 days'
where not exists (select 1 from public.partners where name='West Region Education Board');

insert into public.partners(name, relationship_type, website_url, logo_media_id, approval_status, public_visible, approved_by, approved_at)
select
 'Cameroon Disability Rights Network','Advocacy partner','https://cdrn.cm',null,'approved',true,
 (select id from auth.users order by created_at limit 1),now() - interval '25 days'
where not exists (select 1 from public.partners where name='Cameroon Disability Rights Network');

insert into public.partner_translations(partner_id,locale,description)
select p.id,'en',
 case p.name
  when 'West Region Education Board' then 'Government partner supporting inclusive education implementation across West Region schools.'
  when 'Cameroon Disability Rights Network' then 'Civil society partner advocating for the rights of persons with disabilities.'
 end
from public.partners p
where p.name in ('West Region Education Board','Cameroon Disability Rights Network')
on conflict (partner_id,locale) do nothing;

-- ========================================================================
-- STORIES / NEWS
-- ========================================================================

insert into public.content_items(content_type, slug, status, author_id, published_at, featured, allow_comments, created_at)
values
 ('story','first-steps-at-dchange','published',(select id from auth.users order by created_at limit 1),now() - interval '20 days',true,false,now() - interval '20 days',now() - interval '20 days'),
 ('story','parent-support-group-launch','published',(select id from auth.users order by created_at limit 1),now() - interval '10 days',false,false,now() - interval '10 days',now() - interval '10 days')
on conflict (slug) do nothing;

insert into public.content_translations(content_id,locale,title,excerpt,body,seo_title,seo_description)
values
  ((select id from public.content_items where slug = 'first-steps-at-dchange'), 'en', 'First Steps at the Dchange Center',
   'A child''s first inclusive classroom experience at our Dchange center.',
   jsonb_build_object('blocks', jsonb_build_array(
     jsonb_build_object('type','paragraph','text','When eight-year-old Amina first walked into the Dchange Center classroom, she was unsure. With adaptive seating, patient teachers and classmates who welcomed her, she is now reading her first words.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/classroom-1.jpg'),'altText','Child learning in classroom','caption','Amina''s first day in the inclusive classroom.')
   )),
   'First Steps at the Dchange Center | ISNESI',
   'Read about a child''s first inclusive classroom experience at our Dchange center.')
on conflict (content_id,locale) do nothing;

insert into public.content_translations(content_id,locale,title,excerpt,body,seo_title,seo_description)
values
  ((select id from public.content_items where slug = 'parent-support-group-launch'), 'en', 'Parent Support Group Launches',
   'Families gather for the first monthly parent support group meeting.',
   jsonb_build_object('blocks', jsonb_build_array(
     jsonb_build_object('type','paragraph','text','The first parent support group meeting brought together twelve families from across Dchange. Parents shared experiences, learned about inclusive education options and built a support network.'),
     jsonb_build_object('type','image','mediaId', (select id from public.media_assets where object_path='center/dchange/parent-meeting.jpg'),'altText','Parent support group meeting','caption','Families connecting at the first support group meeting.')
   )),
   'Parent Support Group Launches | ISNESI',
   'Families gather for the first monthly parent support group meeting at ISNESI Dchange Center.')
on conflict (content_id,locale) do nothing;

