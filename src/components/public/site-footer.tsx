import Image from "next/image";
import Link from "next/link";

import type { SiteSettings } from "@/lib/settings";

export type SiteFooterProps = {
  settings?: Partial<SiteSettings>;
};

/** First-character badge used by the reference social row. */
function socialInitial(platform: string): string {
  return platform === "LinkedIn" ? "in" : platform.slice(0, 1);
}

/**
 * Public site footer, matching the dark reference footer.
 *
 * Copy, columns and social links come from CMS `site_settings` when available;
 * otherwise `getSiteSettings` supplies reference-aligned defaults.
 */
export function SiteFooter({ settings }: SiteFooterProps = {}) {
  const year = new Date().getFullYear();
  const footer = settings ?? {};

  return (
    <footer>
      <div className="wrap foot-grid">
        <div>
          <Image
            className="footer-logo"
            src="/brand/logo.png"
            alt="ISNESI"
            width={110}
            height={50}
          />
          <p style={{ marginTop: 14, whiteSpace: "pre-line" }}>
            {footer.footerText}
          </p>
          {(footer.footerSocial ?? []).length > 0 ? (
            <div className="social">
              {(footer.footerSocial ?? []).map((social, index) => (
                <a
                  key={`${social.platform}-${index}`}
                  href={social.url}
                  rel="noopener noreferrer"
                >
                  <span aria-hidden="true">{socialInitial(social.platform)}</span>
                  <span className="sr-only">{social.platform}</span>
                </a>
              ))}
            </div>
          ) : null}
        </div>

        {(footer.footerColumns ?? []).map((column, ci) => (
          <div key={ci}>
            <h3>{column.heading}</h3>
            {column.links.map((link, li) => (
              <p key={li}>
                <Link href={link.href}>{link.label}</Link>
              </p>
            ))}
          </div>
        ))}
      </div>

      <div className="wrap copyright">
        © {year} {footer.copyrightHolder ?? "ISNESI"}. All rights reserved.
      </div>
    </footer>
  );
}
