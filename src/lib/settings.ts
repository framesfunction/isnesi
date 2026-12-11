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

import type { SupabaseClient } from "@supabase/supabase-js";

import { headerNavigation } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";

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
  // Fallbacks always point at real routes so navigation works from every page.
  nav: headerNavigation.map(({ label, href }) => ({ label, href })),
  footerText: "We Leave No Child Behind.\nDisability is part of human diversity.",
  footerColumns: [
    {
      heading: "Discover",
      links: [
        { label: "About us", href: "/about" },
        { label: "Our programmes", href: "/programmes" },
        { label: "Our impact", href: "/impact" },
        { label: "Stories & news", href: "/stories" },
      ],
    },
    {
      heading: "Get involved",
      links: [
        { label: "Volunteer", href: "/get-involved" },
        { label: "Partner with us", href: "/partners" },
        { label: "Refer a child", href: "/contact" },
        { label: "Donate", href: "/donate" },
      ],
    },
    {
      heading: "More",
      links: [
        { label: "Centres", href: "/centers" },
        { label: "Kids corner", href: "/kids-corner" },
        { label: "Contact", href: "/contact" },
      ],
    },
  ],
  // Social accounts are configured by staff. No placeholder links are rendered.
  footerSocial: [],
  copyrightHolder: "ISNESI",
  contactEmail: "hello@isnesi.org",
  contactEmailHref: "mailto:hello@isnesi.org",
  contactLocation: "Cameroon",
  // Phone and WhatsApp stay empty until an official number is published.
  contactPhone: "",
  contactPhoneHref: "",
  contactSocialLabel: "Follow along",
  contactSocial: [],
  whatsapp: "",
};

/**
 * Older CMS rows (and the reference homepage seed) stored in-page anchors such
 * as `#about`. Those anchors only exist on the homepage, so every other route
 * had dead navigation. Map them to the canonical route at read time.
 */
const LEGACY_ANCHOR_ROUTES: Record<string, string> = {
  "#about": "/about",
  "#work": "/programmes",
  "#programmes": "/programmes",
  "#impact": "/impact",
  "#stories": "/stories",
  "#news": "/stories",
  "#involved": "/get-involved",
  "#contact": "/contact",
  "#donate": "/donate",
  "#partners": "/partners",
  "#centers": "/centers",
};

/**
 * Routes that were renamed after links had already been saved in the CMS.
 * Keep old links working instead of silently 404ing on the public site.
 */
const HREF_ALIASES: Record<string, string> = {
  "/kids": "/kids-corner",
};

/** Resolve a CMS href to a real destination, or `""` when it is a placeholder. */
function canonicalHref(value: string): string {
  const href = value.trim();
  if (href === "" || href === "#") return "";
  const anchor = LEGACY_ANCHOR_ROUTES[href] ?? href;
  return HREF_ALIASES[anchor] ?? anchor;
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

/** Like `asString`, but an explicit empty CMS value means "not published yet". */
function asOptionalString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value.trim() : fallback;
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

/**
 * Drop links with no real destination and keep only the first link per href.
 *
 * Several legacy anchors ("Stories" and "News") canonicalise to the same
 * route, and older seeds inserted duplicate menu rows. Rendering both would
 * duplicate React keys and show the same destination twice.
 */
function dedupeNavLinks(links: NavLink[]): NavLink[] {
  const seen = new Set<string>();
  return links.filter((item) => {
    if (item.href.length === 0 || seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}

function asNavLinks(value: unknown, fallback: NavLink[] = []): NavLink[] {
  if (!Array.isArray(value)) return fallback;
  const links = dedupeNavLinks(
    value
      .filter(isRawNavLink)
      .map((item) => ({
        label: item.label,
        href: typeof item.href === "string" ? canonicalHref(item.href) : "",
      })),
  );
  return links.length > 0 ? links : fallback;
}

/**
 * Read the CMS-managed `main` navigation menu.
 *
 * Only visible top-level items are returned: the public header renders a
 * single row of links and has no dropdown affordance. Nested items stay in the
 * database for the admin module and future menus, but are not published here.
 *
 * Returns `null` when the menu does not exist or cannot be read so the caller
 * can fall back to `site_settings.nav` and finally the built-in defaults.
 */
async function loadMainMenu(
  supabase: SupabaseClient<Database>,
): Promise<NavLink[] | null> {
  const { data: menu, error: menuError } = await supabase
    .from("navigation_menus")
    .select("id")
    .eq("key", "main")
    .maybeSingle();

  if (menuError) {
    console.warn("[isnesi] unable to load navigation menu", {
      code: menuError.code,
    });
    return null;
  }
  if (!menu) return null;

  const { data: items, error } = await supabase
    .from("navigation_items")
    .select("label, href")
    .eq("menu_id", menu.id)
    .eq("is_visible", true)
    .is("parent_id", null)
    .order("sort_order", { ascending: true });

  if (error) {
    console.warn("[isnesi] unable to load navigation items", { code: error.code });
    return null;
  }

  const links = dedupeNavLinks(
    (items ?? []).map((item) => ({
      label: item.label,
      href: canonicalHref(item.href),
    })),
  );

  return links.length > 0 ? links : null;
}

function asSocialLinks(value: unknown, fallback: SocialLink[] = []): SocialLink[] {
  if (!Array.isArray(value)) return fallback;
  return value
    .filter(isRawSocialLink)
    .map((item) => ({
      platform: item.platform,
      url: typeof item.url === "string" ? item.url.trim() : "",
    }))
    .filter((item) => item.url !== "" && item.url !== "#");
}

function asFooterColumns(value: unknown): SiteSettings["footerColumns"] {
  if (!Array.isArray(value)) return DEFAULTS.footerColumns;
  const columns = value
    .filter(isRawFooterColumn)
    .map((col) => ({
      heading: col.heading,
      // The reference seed linked "Privacy & accessibility" at the contact
      // page because no policy page existed. Do not publish a mislabelled link.
      links: asNavLinks(col.links).filter(
        (link) =>
          !(link.href === "/contact" && /privacy|accessibility/i.test(link.label)),
      ),
    }))
    .filter((col) => col.links.length > 0);
  return columns.length > 0 ? columns : DEFAULTS.footerColumns;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = createPublicClient();

  const [{ data: rows, error }, mainMenu] = await Promise.all([
    supabase.from("site_settings").select("key, value").eq("is_public", true),
    loadMainMenu(supabase),
  ]);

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
    // The Navigation module owns the header. Fall back to the legacy
    // `site_settings.nav` value, then the built-in default links.
    nav: mainMenu ?? asNavLinks(nav, DEFAULTS.nav),
    footerText: asString(footer.text, DEFAULTS.footerText),
    footerColumns: asFooterColumns(footer.columns),
    footerSocial: asSocialLinks(footer.social),
    copyrightHolder: asString(footer.copyrightHolder, DEFAULTS.copyrightHolder),
    contactEmail: asString(contact.email, DEFAULTS.contactEmail),
    contactEmailHref: asString(contact.emailHref, DEFAULTS.contactEmailHref),
    contactLocation: asOptionalString(contact.location, DEFAULTS.contactLocation),
    contactPhone: asOptionalString(contact.phone, DEFAULTS.contactPhone),
    contactPhoneHref: asOptionalString(
      contact.phoneHref,
      DEFAULTS.contactPhoneHref,
    ),
    contactSocialLabel: asString(
      contact.socialLabel,
      DEFAULTS.contactSocialLabel,
    ),
    contactSocial: asSocialLinks(contact.social),
    whatsapp: asOptionalString(
      social.whatsapp ?? contact.whatsapp,
      DEFAULTS.whatsapp,
    ),
  };
}
