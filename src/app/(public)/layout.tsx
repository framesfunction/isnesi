// app/(public)/layout.tsx
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getSiteSettings } from "@/lib/settings";

/**
 * Public website layout.
 *
 * Public content is CMS-driven and changes without a deploy, so pages revalidate
 * every five minutes instead of being served from a build-time snapshot forever.
 * Chrome (navigation, footer, contact details) is loaded once here for every
 * public page, including the homepage.
 */
export const revalidate = 300;

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <>
      <SiteHeader settings={settings} />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
