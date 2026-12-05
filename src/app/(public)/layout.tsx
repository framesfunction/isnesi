// app/(public)/layout.tsx
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getSiteSettings } from "@/lib/settings";

/**
 * Public website layout.
 *
 * Public content is CMS-driven and changes without a deploy. The layout renders
 * per request so that:
 *  - CMS edits appear immediately rather than after a five-minute window, and
 *  - Next.js can apply the per-request CSP nonce to its inline scripts (a
 *    build-time static page has no request, so its scripts cannot be nonced).
 * Chrome (navigation, footer, contact details) is loaded once here for every
 * public page, including the homepage.
 */
export const dynamic = "force-dynamic";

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
