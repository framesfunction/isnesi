# ISNESI Homepage Content Map

Source of truth: `docs/reference/3.html` (the design reference). Every editable
text field, image, link, CTA and list item below maps 1:1 to that reference.
Layout, tokens and component structure remain in code; only copy/assets and
section on/off + order are CMS-driven (where the design allows it).

Conventions: `field` = CMS-stored; `fixed` = hard-coded in component (not
editable); `type` = zod content type.

---

## Global (site-wide settings — `site_settings` key/value JSONB)

| Setting | Field | Type | Default copy (from reference) | Editable? |
|---|---|---|---|---|
| Site title / SEO title | `seo.title` | text | "ISNESI — We Leave No Child Behind" | yes |
| Meta description | `seo.description` | text | "ISNESI helps every child learn, belong and thrive through inclusive education and community-led support." | yes |
| OG image | `seo.ogImage` | media ref | (hero photo fallback) | yes |
| Theme color | `theme.color` | color | #1B3FA0 | no (design token) |
| Favicon / brand mark | `brand.logo` | media ref | `Logo%203.png` | yes |
| Nav links | `nav.links[]` | ordered list of {label, href} | About → #about; Our Work → #work; Impact → #impact; Stories → #stories; News → #news; Get Involved → #involved; Contact → #contact | yes (label/href; order fixed in code) |
| Footer text | `footer.text` | rich text | "We Leave No Child Behind.\nDisability is part of human diversity." | yes |
| Footer columns | `footer.columns[]` | list of {heading, links[]} | Discover / Get involved / More (see §Footer) | yes (links) |
| Social links | `footer.social[]` | list of {platform, url} | Facebook #, Instagram #, LinkedIn # | yes |
| Contact email | `contact.email` | text | hello@isnesi.org | yes |
| Contact location | `contact.location` | text | "Cameroon · Add verified office address" | yes |
| Contact phone | `contact.phone` | text | "+237 [OFFICIAL NUMBER]" | yes |
| WhatsApp link | `contact.whatsapp` | url | https://wa.me/237000000000 | yes |
| Copyright year | `footer.copyright` | text | "© {{year}} ISNESI. All rights reserved." | year auto; holder text fixed |

---

## Section 1 — Hero (`id="home"`)

| Field | Type | Default copy | Editable? | Notes |
|---|---|---|---|---|
| eyebrow | text | "A brighter, more inclusive tomorrow" | yes | small caps green |
| headline | text | "Every child can belong." | yes | h1; "belong." highlighted in green with yellow underline |
| lead | text | "We help make learning welcoming and accessible for children with disabilities and other vulnerable children — because every child deserves the chance to shine." | yes | `.lead` |
| primary CTA label | text | "Explore our work ✦" | yes | blue filled btn → #work |
| primary CTA href | url | "#work" | yes | |
| secondary CTA label | text | "Be part of it" | yes | outline btn → #involved |
| secondary CTA href | url | "#involved" | yes | |
| tagline | text | "We Leave No Child Behind." | yes | below CTAs |
| diversity note | text | "Disability is part of human diversity." | yes | small gray line under tagline |
| hero photo | media ref (image) | Unsplash classroom photo | yes | alt from CMS; decorative=false |
| sticker one text | text | "Big dreams belong here!" | yes | yellow sticker, bottom-left |
| sticker two text | text | "Everyone is welcome ✨" | yes | coral sticker, bottom-right |
| confetti chars | fixed | ✳ / ✦ / • | no | decoration |
| section toggle | boolean | true | yes | section can be hidden |

## Section 2 — Stats (`id="impact"`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| items[] | ordered list of {value, label} | 250+ Children reached*; 35+ Educators supported*; 18 Community activities*; 12 Partners engaged* | yes (4 items; reorderable) |
| footnote | text | "*Illustrative demo figures. Replace with verified ISNESI monitoring data before publication." | yes |

## Section 3 — About (`id="about"`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "Hello, we're ISNESI!" | yes |
| heading | text | "A world where every child has room to grow." | yes |
| intro | text | "ISNESI (Inclusive Special Needs Education & Social Innovation) works with children, families, educators and communities to build a more inclusive society. We focus on strengths, remove barriers and make participation possible." | yes |
| vision title | text | "Our vision" | yes |
| vision body | text | "To build an inclusive and equitable society where every child and person with a disability has equal access to quality education, opportunities, dignity, and full participation in community life." | yes |
| mission title | text | "Our mission" | yes |
| mission body | text | "To promote inclusive and special needs education through innovative, accessible, and community-driven solutions that empower children with disabilities and other vulnerable children to learn, thrive, and participate fully in society." | yes |
| illustration | media ref | inline SVG (growing from book) | yes (image or SVG stays fixed in code; alt from CMS) |

## Section 4 — Programs (`id="work"`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "What we do" | yes |
| heading | text | "Little steps. Big possibilities." | yes |
| intro | text | "We bring people together around six areas of action that help children learn, participate and thrive." | yes |
| items[] | ordered list of {icon, title, body} | Inclusive Education / Special Needs Support / Social Innovation / Capacity Building / Advocacy & Awareness / Partnerships | yes (6 items; reorderable; icon is a fixed emoji per item in code) |

## Section 5 — Impact / Use of donations (`id=` none, class `impact-use`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "Your support in action" | yes |
| heading | text | "Every contribution helps open a door." | yes |
| intro | text | "Donations can help strengthen inclusive learning, practical support for children and families, and community-led solutions." | yes |
| CTA label | text | "Make a difference ♥" | yes |
| CTA href | url | "#donate" | yes |
| chart title | text | "How donations may be used" | yes |
| chart note | text | "Example allocation for layout demonstration." | yes |
| bar items[] | list of {label, pct, color} | Programmes & direct support 65% (blue); Operations & delivery 20% (green); Monitoring & accountability 15% (coral) | yes |
| chart disclaimer | text | "Replace these illustrative percentages with approved financial reporting before launch." | yes |

## Section 6 — Kids' Corner (`id=` none, class `kids`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "A little space for big imaginations" | yes |
| heading | text | "Welcome to the Kids' Corner!" | yes |
| intro | text | "A cheerful space for children to explore stories, creative activities, learning games and ideas about friendship, kindness and inclusion." | yes |
| CTA label | text | "Kids' Corner coming soon ✨" | yes |
| CTA href | url | "#contact" | yes |
| illustration | fixed SVG | playful children illustration | no (art is fixed; decorative) |

## Section 7 — Stories (`id="stories"`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "Stories from our community" | yes |
| heading | text | "Every child has a story worth sharing." | yes |
| intro | text | "Celebrate the creativity, determination and achievements of children, families and educators." | yes |
| items[] | ordered list of {pill, title, body, linkLabel, linkHref, image} | 3 stories (In the classroom / Children's voices / Community) | yes (repeatable; images from media library) |

## Section 8 — News (class `bg:#F0F5FF`, `id="news"`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "What's happening" | yes |
| heading | text | "News, notes & happy updates." | yes |
| intro | text | "Find programme news, upcoming activities, opportunities and announcements from ISNESI." | yes |
| CTA label | text | "Ask us for updates →" | yes |
| CTA href | url | "#contact" | yes |

## Section 9 — Get involved (`id="involved"`, class `getin`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "Join the ISNESI family" | yes |
| heading | text | "There are so many ways to help." | yes |
| intro | text | "Share your time, explore a partnership or connect a child and family with support." | yes |
| referral note | text | "For child referrals, provide only the minimum information needed for our team to make a safe first contact. Do not include medical records or sensitive details in this demo form." | yes |
| form tabs[] | list of {label, kind} | Volunteer / Partner / Refer a child | yes (labels) |
| form field label (details) | text | "How would you like to volunteer?" | yes |
| submit label | text | "Send enquiry →" | yes |
| form disclaimer | text | "Demo only: information stays in this browser session and is not sent to ISNESI. Connect a secure backend before launch." | yes |

## Section 10 — Donate (`id="donate"`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "Make a gift" | yes |
| heading | text | "Help every child shine." | yes |
| intro | text | "Choose a contribution to support inclusive education and community-led action." | yes |
| frequency options[] | list | One-time / Monthly | yes (labels) |
| amount options[] | list of {label} | 2,500 / 5,000 / 10,000 / 25,000 | yes (labels) |
| custom amount label | text | "Custom amount (XAF)" | yes |
| payment method options[] | list | Mobile Money / Card / Bank transfer | yes (labels) |
| payment note | text | "Mobile Money selected. Secure payment instructions will appear once a provider is connected." | yes |
| continue label | text | "Continue to donate ♥" | yes |
| donate disclaimer | text | "No payment is processed in this prototype. Never enter a PIN or card details here." | yes |
| aside title | text | "Your kindness can make room for possibility." | yes |
| aside body | text | "Before launch, ISNESI should publish verified payment details, donation receipts policy, audited financial reports and a clear privacy notice.\nThank you for standing with children and families." | yes |

## Section 11 — Partners

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "Better together" | yes |
| heading | text | "Our partners" | yes |
| intro | text | "We value the organisations and communities working alongside us." | yes |
| items[] | list of {name, logo} | "PARTNER LOGO" × 4 (placeholders) | yes (repeatable; logo from media library) |

## Section 12 — Newsletter

| Field | Type | Default | Editable? |
|---|---|---|---|
| heading | text | "Good news in your inbox!" | yes |
| intro | text | "Get occasional ISNESI updates, stories and opportunities." | yes |
| input placeholder | text | "Your email address" | yes |
| button label | text | "Sign me up" | yes |
| consent label | text | "I agree to receive ISNESI news and updates by email." | yes |

## Section 13 — Contact (`id="contact"`)

| Field | Type | Default | Editable? |
|---|---|---|---|
| eyebrow | text | "Say hello" | yes |
| heading | text | "Let's make inclusion happen together." | yes |
| intro | text | "Have a question, an idea or a way to work together? We'd love to hear from you." | yes |
| email CTA label | text | "Email our team →" | yes |
| email CTA href | url | "mailto:hello@isnesi.org" | yes |
| contact email label | text | "Email" | yes |
| contact email value | text/link | hello@isnesi.org | yes |
| contact location label | text | "Location" | yes |
| contact location value | text | "Cameroon · Add verified office address" | yes |
| contact phone label | text | "Phone / WhatsApp" | yes |
| contact phone value | text | "+237 [OFFICIAL NUMBER]" | yes |
| social label | text | "Follow along" | yes |
| social links[] | list of {platform, url} | Facebook # · Instagram # · LinkedIn # | yes |

## Footer

| Field | Type | Default | Editable? |
|---|---|---|---|
| logo | media ref | `Logo%203.png` | yes |
| footer text | rich text | "We Leave No Child Behind.\nDisability is part of human diversity." | yes |
| social links | list | Facebook / Instagram / LinkedIn | yes |
| columns | list of {heading, links[]} | Discover / Get involved / More (see nav) | yes |
| copyright holder | text | "ISNESI. All rights reserved." | yes |

## Floating widgets (reference includes these; out of CMS scope for now)

| Widget | Fixed? | Notes |
|---|---|---|
| WhatsApp button (`wa.me/237000000000`) | yes | placeholder number; keep fixed |
| Accessibility panel (A+ / high contrast / dyslexia / reduce motion) | yes | low-cost aids the reference calls for; keep fixed |
| Toast | yes | fixed |

---

## Fields that are NOT editable (remain in code)

- All colors, typography scale, spacing, radii, shadows, breakpoints (tokens from `3.html`, locked in `globals.css`/Tailwind).
- Component structure, grid ratios, hover transforms, borders, blobs/stickers shapes.
- Emoji icons (program icons), SVG illustrations (about growing-book, kids playing).
- The admin preview panel itself (`<section class="admin">` in reference) — not part of public CMS.
