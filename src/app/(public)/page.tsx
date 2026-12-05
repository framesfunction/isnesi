// app/(public)/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HomeSections } from "@/components/public/home/sections";
import type { HomeSection } from "@/components/public/home/sections";
import { getMediaPublicUrls } from "@/features/media/public-queries";
import { getPublicPage } from "@/features/pages/queries";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

/** SEO for the homepage comes from the CMS page translation, then site settings. */
export async function generateMetadata(): Promise<Metadata> {
  const [cmsPage, settings] = await Promise.all([
    getPublicPage("home"),
    getSiteSettings(),
  ]);

  const title = cmsPage?.seoTitle ?? cmsPage?.title ?? settings.seoTitle;
  const description =
    cmsPage?.seoDescription ?? cmsPage?.excerpt ?? settings.seoDescription;

  return {
    // The CMS value is the complete title; do not append the root template.
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: "/",
    },
  };
}

const MEDIA_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isMediaId(value: unknown): value is string {
  return typeof value === "string" && MEDIA_ID_PATTERN.test(value);
}

/** A legacy config may already store a renderable URL/path instead of an id. */
function isRenderableSrc(value: unknown): value is string {
  return (
    typeof value === "string" &&
    (value.startsWith("/") || /^https?:\/\//i.test(value))
  );
}

/** Collect every media id referenced by homepage section configs. */
function collectMediaIds(sections: HomeSection[]): string[] {
  const ids = new Set<string>();
  const walk = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (value && typeof value === "object") {
      const obj = value as Record<string, unknown>;
      for (const [key, val] of Object.entries(obj)) {
        if (key === "mediaUrl" || key === "logoUrl") continue;
        if ((key === "mediaId" || key === "logo" || key === "image") && isMediaId(val)) {
          ids.add(val);
        } else {
          walk(val);
        }
      }
    }
  };
  sections.forEach((section) => walk(section.config));
  return Array.from(ids);
}

type MediaUrlMap = Record<string, { url?: string | null } | null | undefined>;

/**
 * Resolve media ids to public URLs at every depth of a section config.
 *
 * Homepage configs reference media in three shapes:
 *  - `mediaId` on hero/about sections -> `mediaUrl`
 *  - `image` on each story item       -> `mediaUrl`
 *  - `logo` on each partner item      -> `logoUrl`
 * Walking recursively means a new nested media field only needs a matching key
 * here, rather than a bespoke branch per section type.
 */
function enrichValue(value: unknown, urls: MediaUrlMap): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => enrichValue(item, urls));
  }
  if (!value || typeof value !== "object") return value;

  const source = value as Record<string, unknown>;
  const result: Record<string, unknown> = { ...source };

  if (isMediaId(source.mediaId)) {
    result.mediaUrl = urls[source.mediaId]?.url ?? null;
  }
  if (isMediaId(source.image)) {
    result.mediaUrl = urls[source.image]?.url ?? null;
  } else if (isRenderableSrc(source.image)) {
    result.mediaUrl = source.image;
  }
  if (isMediaId(source.logo)) {
    result.logoUrl = urls[source.logo]?.url ?? null;
  } else if (isRenderableSrc(source.logo)) {
    result.logoUrl = source.logo;
  }

  for (const [key, child] of Object.entries(source)) {
    if (key === "mediaUrl" || key === "logoUrl") continue;
    result[key] = enrichValue(child, urls);
  }
  return result;
}

/** Resolve media ids to public URLs and inject them into section configs. */
async function enrichSections(sections: HomeSection[]): Promise<HomeSection[]> {
  const ids = collectMediaIds(sections);
  const urls = ids.length === 0 ? {} : await getMediaPublicUrls(ids);

  return sections.map((section) => ({
    ...section,
    config: enrichValue(section.config, urls) as Record<string, unknown>,
  }));
}

export default async function HomePage() {
  const cmsPage = await getPublicPage("home");

  if (!cmsPage) return notFound();

  const sections = await enrichSections(
    cmsPage.sections.map((section) => ({
      id: section.id,
      key: section.key,
      type: section.type,
      sortOrder: section.sortOrder,
      isEnabled: true,
      config: section.config as Record<string, unknown>,
    })),
  );

  return <HomeSections sections={sections} />;
}
