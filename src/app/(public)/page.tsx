// app/(public)/page.tsx
import { notFound } from "next/navigation";

import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { HomeSections } from "@/components/public/home/sections";
import type { HomeSection } from "@/components/public/home/sections";
import { getMediaPublicUrls } from "@/features/media/public-queries";
import { getPublicPage } from "@/features/pages/queries";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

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
        if ((key === "mediaId" || key === "logo" || key === "image") && typeof val === "string") {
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

/** Resolve media ids to public URLs and inject them into section configs. */
async function enrichSections(sections: HomeSection[]): Promise<HomeSection[]> {
  const ids = collectMediaIds(sections);
  const urls = ids.length === 0 ? {} : await getMediaPublicUrls(ids);

  return sections.map((section) => {
    const config = { ...(section.config as Record<string, unknown>) };
    for (const key of ["mediaId", "logo", "image"]) {
      const id = config[key];
      if (typeof id === "string") {
        config.mediaUrl = (urls[id] as { url?: string | null } | undefined)?.url ?? null;
      }
    }
    return { ...section, config };
  });
}

export default async function HomePage() {
  const settings = await getSiteSettings();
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

  return (
    <>
      <SiteHeader settings={settings} />
      <main id="main">
        <HomeSections sections={sections} />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
