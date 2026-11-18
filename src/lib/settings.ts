/**
 * Site-wide settings read from `public.site_settings`.
 *
 * Each row is `{ key, value: jsonb, is_public, updated_by, updated_at }`.
 * Public rows (`is_public = true`) are readable by anonymous visitors through
 * the `public_site_settings` RLS policy, so this helper can be used in Server
 * Components without a session. Everything else is admin-only.
 *
 * All values fall back to safe, reference-aligned defaults when the database
 * is unreachable or a key is missing. Defaults are never presented as "CMS
 * content" — they are the last-resort renderable fallback.
 */

import { createPublicClient } from "@/lib/supabase/public";

export type SocialLink = { platform: string; url: string };
export type NavLink = { label: string; href: string };

export type SiteSettings = {
  seoTitle: string;
  seoDescription: string;
  ogImage: string | null;
  themeColor: string;
  siteName: string;
  tagline: string;
  nav: NavLink[];
  footerText: string;
  footerColumns: { heading: string; links: NavLink[] }[];
  footerSocial: SocialLink[];
  copyrightHolder: string;
  contactEmail: string;
  contactEmailHref: string;
  contactLocation: string;
  contactPhone: string;
  contactPhoneHref: string;
  contactSocialLabel: string;
  contactSocial: SocialLink[];
  whatsapp: string;
};

const DEFAULTS: SiteSettings = {
  seoTitle: "ISNESI — We Leave No Child Behind",
  seoDescription:
    "ISNESI helps every child learn, belong and thrive through inclusive education and community-led support.",
  ogImage: null,
  themeColor: "#1B3FA0",
  siteName: "ISNESI",
  tagline: "We Leave No Child Behind.",
  nav: [
    { label: "About", href: "#about" },
    { label: "Our Work", href: "#work" },
    { label: "Impact", href: "#impact" },
    { label: "Stories", href: "#stories" },
    { label: "News", href: "#news" },
    { label: "Get Involved", href: "#involved" },
    { label: "Contact", href: "#contact" },
  ],
  footerText: "We Leave No Child Behind.\nDisability is part of human diversity.",
  footerColumns: [
    {
      heading: "Discover",
      links: [
        { label: "About us", href: "#about" },
        { label: "Our work", href: "#work" },
        { label: "Our impact", href: "#impact" },
        { label: "Stories", href: "#stories" },
      ],
    },
    {
      heading: "Get involved",
      links: [
        { label: "Volunteer", href: "#involved" },
        { label: "Partner", href: "#involved" },
        { label: "Refer a child", href: "#involved" },
        { label: "Donate", href: "#donate" },
      ],
    },
    {
      heading: "More",
      links: [
        { label: "News", href: "#news" },
        { label: "Contact", href: "#contact" },
        { label: "Privacy & accessibility", href: "#contact" },
      ],
    },
  ],
  footerSocial: [
    { platform: "Facebook", url: "#" },
    { platform: "Instagram", url: "#" },
    { platform: "LinkedIn", url: "#" },
  ],
  copyrightHolder: "ISNESI",
  contactEmail: "hello@isnesi.org",
  contactEmailHref: "mailto:hello@isnesi.org",
  contactLocation: "Cameroon · Add verified office address",
  contactPhone: "+237 [OFFICIAL NUMBER]",
  contactPhoneHref: "https://wa.me/237000000000",
  contactSocialLabel: "Follow along",
  contactSocial: [
    { platform: "Facebook", url: "#" },
    { platform: "Instagram", url: "#" },
    { platform: "LinkedIn", url: "#" },
  ],
  whatsapp: "https://wa.me/237000000000",
};

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

type RawNavLink = { label: string; href?: unknown };
type RawSocialLink = { platform: string; url?: unknown };
type RawFooterColumn = { heading: string; links?: unknown };

function isRawNavLink(item: unknown): item is RawNavLink {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof (item as RawNavLink).label === "string"
  );
}

function isRawSocialLink(item: unknown): item is RawSocialLink {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof (item as RawSocialLink).platform === "string"
  );
}

function isRawFooterColumn(col: unknown): col is RawFooterColumn {
  return (
    col !== null &&
    typeof col === "object" &&
    typeof (col as RawFooterColumn).heading === "string"
  );
}

function asNavLinks(value: unknown): NavLink[] {
  if (!Array.isArray(value)) return DEFAULTS.nav;
  return value
    .filter(isRawNavLink)
    .map((item) => ({
      label: item.label,
      href: typeof item.href === "string" ? item.href : "#",
    }));
}

function asSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return DEFAULTS.footerSocial;
  return value
    .filter(isRawSocialLink)
    .map((item) => ({
      platform: item.platform,
      url: typeof item.url === "string" ? item.url : "#",
    }));
}

function asFooterColumns(value: unknown): SiteSettings["footerColumns"] {
  if (!Array.isArray(value)) return DEFAULTS.footerColumns;
  return value
    .filter(isRawFooterColumn)
    .map((col) => ({
      heading: col.heading,
      links: asNavLinks(col.links),
    }));
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = createPublicClient();

  const { data: rows, error } = await supabase
    .from("site_settings")
    .select("key, value")
    .eq("is_public", true);

  if (error || !rows) {
    console.warn("[isnesi] unable to load site settings", {
      code: error?.code,
    });
    return DEFAULTS;
  }

  const byKey = new Map(
    rows.map((row) => [row.key, row.value] as [string, unknown]),
  );

  const get = (key: string): unknown => byKey.get(key);

  const seo = (get("seo") as Record<string, unknown> | undefined) ?? {};
  const nav = get("nav");
  const footer = (get("footer") as Record<string, unknown> | undefined) ?? {};
  const contact = (get("contact") as Record<string, unknown> | undefined) ?? {};
  const social = (get("social") as Record<string, unknown> | undefined) ?? {};

  return {
    seoTitle: asString(seo.title, DEFAULTS.seoTitle),
    seoDescription: asString(seo.description, DEFAULTS.seoDescription),
    ogImage: asStringOrNull(seo.ogImage),
    themeColor: asString(seo.themeColor, DEFAULTS.themeColor),
    siteName: asString(seo.siteName, DEFAULTS.siteName),
    tagline: asString(footer.tagline ?? footer.text, DEFAULTS.tagline),
    nav: asNavLinks(nav),
    footerText: asString(footer.text, DEFAULTS.footerText),
    footerColumns: asFooterColumns(footer.columns),
    footerSocial: asSocialLinks(footer.social),
    copyrightHolder: asString(footer.copyrightHolder, DEFAULTS.copyrightHolder),
    contactEmail: asString(contact.email, DEFAULTS.contactEmail),
    contactEmailHref: asString(contact.emailHref, DEFAULTS.contactEmailHref),
    contactLocation: asString(contact.location, DEFAULTS.contactLocation),
    contactPhone: asString(contact.phone, DEFAULTS.contactPhone),
    contactPhoneHref: asString(
      contact.phoneHref,
      DEFAULTS.contactPhoneHref,
    ),
    contactSocialLabel: asString(
      contact.socialLabel,
      DEFAULTS.contactSocialLabel,
    ),
    contactSocial: asSocialLinks(contact.social),
    whatsapp: asString(social.whatsapp ?? contact.whatsapp, DEFAULTS.whatsapp),
  };
}
