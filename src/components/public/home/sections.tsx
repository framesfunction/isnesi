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
        const config = section.config as never;
        let body = null;
        switch (section.type) {
          case "hero":
            body = <Hero config={config} />;
            break;
          case "stats":
            body = <Stats config={config} />;
            break;
          case "about":
            body = <About config={config} />;
            break;
          case "programs":
            body = <Programs config={config} />;
            break;
          case "impact":
            body = <Impact config={config} />;
            break;
          case "kids":
            body = <Kids config={config} />;
            break;
          case "stories":
            body = <Stories config={config} />;
            break;
          case "news":
            body = <News config={config} />;
            break;
          case "getin":
            body = <GetInvolved config={config} />;
            break;
          case "donate":
            body = <Donate config={config} />;
            break;
          case "partners":
            body = <Partners config={config} />;
            break;
          case "newsletter":
            body = <Newsletter config={config} />;
            break;
          case "contact":
            body = <Contact config={config} />;
            break;
          default:
            body = null;
        }

        if (!body) return null;

        // The wrapper carries CMS identity for E2E assertions; it has no visual
        // effect because each section supplies its own full-width styling.
        return (
          <div key={section.id} data-section-key={section.key} data-section-type={section.type}>
            {body}
          </div>
        );
      })}
    </>
  );
}
