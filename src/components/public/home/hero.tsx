"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export type HeroConfig = {
  eyebrow?: string | null;
  title: string;
  description?: string | null;
  lead?: string | null;
  mediaUrl?: string | null;
  altText?: string | null;
  actions?: Array<{ label: string; href: string; emphasis?: "primary" | "outline" }>;
  stickerOne?: string | null;
  stickerTwo?: string | null;
  tagline?: string | null;
  diversityNote?: string | null;
  isEnabled?: boolean;
};

const ACTION_VARIANT: Record<
  "primary" | "outline",
  string
> = {
  primary:
    "bg-brand text-white border-brand shadow-[0_4px_0_#10296e] hover:shadow-[0_6px_0_#10296e] hover:-translate-y-1",
  outline: "bg-white text-brand border-2 border-brand shadow-none",
};

/** Highlight the first occurrence of "belong" (case-insensitive) as in the reference. */
function highlightBelong(value: string): string | ReactNode {
  const match = value.match(/belong\./i);
  if (!match) return value;
  const idx = match.index ?? 0;
  const before = value.slice(0, idx);
  const after = value.slice(idx + match[0].length);
  return (
    <>
      {before}
      <span className="highlight">{match[0]}</span>
      {after}
    </>
  );
}

/**
 * Hero section matching docs/reference/3.html.
 *
 * - One h1, eyebrow above, lead below, two CTAs.
 * - Photo with the reference's irregular border-radius, white border and blob
 *   decorations; alt text comes from the CMS.
 * - Stickers rotated at the bottom corners.
 */
export function Hero({ config }: { config: HeroConfig }) {
  if (config.isEnabled === false) return null;

  const eyebrow = config.eyebrow ?? "A brighter, more inclusive tomorrow";
  const title = config.title ?? "Every child can belong.";
  const lead = config.lead ?? config.description ?? "";
  const tagline = config.tagline ?? "We Leave No Child Behind.";
  const diversityNote = config.diversityNote ?? "Disability is part of human diversity.";
  const actions = config.actions ?? [
    { label: "Explore our work ✦", href: "#work", emphasis: "primary" },
    { label: "Be part of it", href: "#involved", emphasis: "outline" },
  ];
  const stickerOne = config.stickerOne ?? "Big dreams belong here!";
  const stickerTwo = config.stickerTwo ?? "Everyone is welcome ✨";

  return (
    <section id="home" className="hero relative overflow-hidden" style={{ padding: "54px 0 72px" }}>
      <div className="wrap hero-grid">
        <div className="hero-copy relative z-[2]">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="mt-3 mb-5">{highlightBelong(title)}</h1>
          {lead ? <p className="lead">{lead}</p> : null}
          <div className="hero-actions">
            {actions.map((action, index) => {
              return (
                <Link key={index} href={action.href} className={`btn ${ACTION_VARIANT[action.emphasis ?? "primary"]}`}>
                  {action.label}
                  {action.emphasis === "primary" && (
                    <ArrowRight className="size-4" aria-hidden="true" />
                  )}
                </Link>
              );
            })}
          </div>
          <div className="tagline">
            {tagline}
            <span aria-hidden="true" className="ml-1" style={{ fontSize: "1.25rem", color: "var(--coral)" }}>
              ✦
            </span>
          </div>
          {diversityNote ? (
            <p className="mt-2 text-[.88rem] text-ink-muted" style={{ marginTop: "8px" }}>
              {diversityNote}
            </p>
          ) : null}
        </div>

        <div className="hero-art relative z-0 min-h-[475px]">
          <div className="blob" />
          <div className="blob2" />
          <div className="blob3" />
          <span className="confetti c1">✳</span>
          <span className="confetti c2">✦</span>
          <span className="confetti c3">•</span>
          <HeroPhoto src={config.mediaUrl} alt={config.altText ?? "Children learning together in a bright classroom"} />
          <div className="sticker one">{stickerOne}</div>
          <div className="sticker two">{stickerTwo}</div>
        </div>
      </div>
    </section>
  );
}

function HeroPhoto({ src, alt }: { src?: string | null; alt: string }) {
  // Local seed media keeps the homepage working before the CMS has a hero image
  // and avoids allowing a third-party image host in `next.config.ts`.
  const fallback = "/seed-media/classroom.jpg";
  return (
    <Image
      className="hero-photo"
      src={src ?? fallback}
      alt={alt}
      width={1000}
      height={820}
      priority
      sizes="(max-width: 760px) 84vw, 85vw"
    />
  );
}
