"use client";

import { Heart, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

import { BrandMark } from "@/components/shared/brand-mark";
import { headerNavigation, primaryCallsToAction } from "@/lib/site";
import type { SiteSettings, NavLink } from "@/lib/settings";

export type SiteHeaderProps = {
  settings?: Partial<SiteSettings> & { nav?: NavLink[] };
};

/**
 * Public site header.
 *
 * - Sticky, keyboard accessible, with a visible focus ring on every control.
 * - Navigation comes from the CMS Navigation module when available, falling
 *   back to `site_settings.nav` and then the built-in defaults.
 *
 * The mobile menu is a native `<details>` disclosure rather than a JS-only
 * button. That keeps the hamburger working in the window between the HTML
 * painting and React hydrating (and even if hydration fails entirely), while
 * the effects below add the behaviour native details lacks: closing on route
 * change, Escape and outside clicks.
 */
export function SiteHeader({ settings }: SiteHeaderProps = {}) {
  const pathname = usePathname();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  // `getSiteSettings` already canonicalises CMS anchors to real routes. The
  // local fallback is only used when the header is rendered without settings.
  const nav: NavLink[] =
    settings?.nav && settings.nav.length > 0
      ? settings.nav
      : headerNavigation.map(({ label, href }) => ({ label, href }));

  /** Close the native disclosure. Safe before hydration too: it only touches the DOM. */
  const closeMenu = useCallback(() => {
    const details = detailsRef.current;
    if (details?.open) details.open = false;
  }, []);

  // Close the disclosure whenever the route changes (client navigation).
  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    const closeOnOutsideClick = (event: MouseEvent | TouchEvent) => {
      const details = detailsRef.current;
      if (details?.open && !details.contains(event.target as Node)) closeMenu();
    };

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [closeMenu]);

  const isActive = (href: string) =>
    href.startsWith("/") && (pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-50 border-b-2 border-line/80 bg-cream/95 backdrop-blur supports-backdrop-filter:bg-cream/80">
      <div className="mx-auto flex h-19 w-full max-w-6xl items-center justify-between gap-4 px-5">
        <BrandMark variant="header" />

        <nav
          aria-label="Main"
          className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 overflow-x-auto lg:flex"
        >
          {nav.map((item, index) => (
            <Link
              key={`${item.href}-${index}`}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={[
                "shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                isActive(item.href)
                  ? "bg-brand-soft text-brand"
                  : "text-ink hover:bg-brand-soft hover:text-brand",
              ].join("")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={primaryCallsToAction.donate.href}
            className="hidden items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold !text-white shadow-[0_4px_0_#10296e] transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:inline-flex"
          >
            <Heart aria-hidden="true" className="size-4" />
            {primaryCallsToAction.donate.label}
          </Link>

          <details ref={detailsRef} className="group relative lg:hidden">
            <summary
              aria-label="Menu"
              className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-xl border-2 border-line bg-white text-brand transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden"
            >
              <Menu aria-hidden="true" className="size-5 group-open:hidden" />
              <X aria-hidden="true" className="hidden size-5 group-open:block" />
            </summary>

            <div
              id="mobile-navigation"
              className="absolute right-0 top-[calc(100%+0.75rem)] z-10 max-h-[calc(100dvh-6rem)] w-[calc(100vw-2.5rem)] max-w-sm overflow-y-auto rounded-2xl border-2 border-line bg-cream p-3 shadow-[0_24px_70px_rgba(24,36,67,0.18)]"
            >
              <nav aria-label="Mobile" className="grid gap-1">
                {nav.map((item, index) => (
                  <Link
                    key={`${item.href}-${index}`}
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={[
                      "rounded-xl px-3 py-3 text-base font-semibold transition-colors",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                      isActive(item.href)
                        ? "bg-brand-soft text-brand"
                        : "text-ink hover:bg-brand-soft hover:text-brand",
                    ].join(" ")}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-3 grid gap-2 border-t-2 border-line pt-3">
                <Link
                  href={primaryCallsToAction.donate.href}
                  onClick={closeMenu}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-bold !text-white"
                >
                  <Heart aria-hidden="true" className="size-4" />
                  {primaryCallsToAction.donate.label}
                </Link>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
