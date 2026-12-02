"use client";

import Image from "next/image";

export type StoryItem = {
  pill: string;
  title: string;
  body: string;
  linkLabel: string;
  linkHref: string;
  mediaUrl?: string | null;
  altText?: string | null;
};

export type StoriesConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: StoryItem[];
};

/** Local seed media used when a story has no uploaded image yet. */
const STORY_FALLBACKS = [
  "/seed-media/community-learning.jpg",
  "/seed-media/teacher-workshop.jpg",
  "/seed-media/assistive-learning.jpg",
];

/** Stories section (id="stories" in the reference). */
export function Stories({ config }: { config: StoriesConfig }) {
  const items = config.items ?? [];
  return (
    <section className="stories" id="stories">
      <div className="wrap">
        <div className="section-head">
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
        </div>
        <div className="story-grid">
          {items.map((item, index) => {
            const src =
              item.mediaUrl ??
              STORY_FALLBACKS[index % STORY_FALLBACKS.length];
            return (
              <article key={index} className="story">
                <Image src={src} alt={item.altText ?? ""} width={700} height={205} loading="lazy" decoding="async" />
                <div className="story-copy">
                  <span className="pill">{item.pill}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <a href={item.linkHref}>Read the story →</a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
