import Link from "next/link";

import { BrandMark } from "@/components/shared/brand-mark";
import { siteConfig } from "@/lib/site";
import type { SiteSettings } from "@/lib/settings";

export type SiteFooterProps = {
  settings?: Partial<SiteSettings>;
};

/**
 * Public site footer.
 *
 * Footer text, columns, social links and copyright come from CMS
 * `site_settings` when available, falling back to `lib/site.ts`.
 */
export function SiteFooter({ settings }: SiteFooterProps = {}) {
  const year = new Date().getFullYear();
  const footer = settings ?? {};

  return (
    <footer className="mt-24 border-t-2 border-line bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="md:col-span-2">
          <BrandMark variant="footer" />
          <p className="mt-4 max-w-sm text-sm text-ink-muted">
            {siteConfig.description}
          </p>
          <p className="mt-4 text-sm font-semibold text-brand">
            {footer.tagline ?? siteConfig.tagline}
          </p>
        </div>

        {(footer.footerColumns ?? []).map((column, ci) => (
          <div key={ci}>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
              {column.heading}
            </h3>
            <ul className="grid gap-2">
              {column.links.map((link, li) => (
                <li key={li}>
                  <Link href={link.href} className="rounded text-ink transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="text-sm">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
            Follow along
          </h2>
          <div className="flex gap-3">
            {(footer.footerSocial ?? []).map((social, index) => (
              <a
                key={index}
                href={social.url}
                aria-label={social.platform}
                className="text-ink hover:text-brand focus-visible:underline"
              >
                {social.platform}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {footer.copyrightHolder ?? siteConfig.legalName}. All rights reserved.
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/privacy" className="hover:text-brand hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-brand hover:underline">
              Terms
            </Link>
            <Link href="/accessibility" className="hover:text-brand hover:underline">
              Accessibility
            </Link>
            <Link href="/safeguarding" className="hover:text-brand hover:underline">
              Safeguarding
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
