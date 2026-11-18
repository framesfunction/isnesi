"use client";

import { Hero } from "./hero";
import { Stats } from "./stats";
import { About } from "./about";
import { Programs } from "./programs";
import { Impact } from "./impact";
import { Kids } from "./kids";
import { Stories } from "./stories";
import { News } from "./news";
import { GetInvolved } from "./getin";
import { Donate } from "./donate";
import { Partners } from "./partners";
import { Newsletter } from "./newsletter";
import { Contact } from "./contact";

export type HomeSection = {
  id: string;
  key: string;
  type: string;
  sortOrder: number;
  isEnabled?: boolean;
  config: Record<string, unknown>;
};

/** Render the homepage sections in CMS order, skipping disabled sections. */
export function HomeSections({ sections }: { sections: HomeSection[] }) {
  const renderable = sections.filter((section) => section.isEnabled !== false);

  return (
    <>
      {renderable.map((section) => {
        const config = section.config as Record<string, unknown>;
        switch (section.type) {
          case "hero":
            return <Hero key={section.id} config={config as never} />;
          case "stats":
            return <Stats key={section.id} config={config as never} />;
          case "about":
            return <About key={section.id} config={config as never} />;
          case "programs":
            return <Programs key={section.id} config={config as never} />;
          case "impact":
            return <Impact key={section.id} config={config as never} />;
          case "kids":
            return <Kids key={section.id} config={config as never} />;
          case "stories":
            return <Stories key={section.id} config={config as never} />;
          case "news":
            return <News key={section.id} config={config as never} />;
          case "getin":
            return <GetInvolved key={section.id} config={config as never} />;
          case "donate":
            return <Donate key={section.id} config={config as never} />;
          case "partners":
            return <Partners key={section.id} config={config as never} />;
          case "newsletter":
            return <Newsletter key={section.id} config={config as never} />;
          case "contact":
            return <Contact key={section.id} config={config as never} />;
          default:
            return null;
        }
      })}
    </>
  );
}
