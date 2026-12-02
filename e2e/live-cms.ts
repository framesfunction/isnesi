import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Read the live Supabase public API directly from the same environment Next.js
 * uses. E2E tests deliberately query the real CMS instead of mocking it.
 */
export type LiveHomePage = {
  title: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  excerpt: string | null;
  sections: Array<{ key: string; type: string; config: Record<string, unknown> }>;
};

function loadEnv(): { url: string; anonKey: string } {
  const file = resolve(process.cwd(), ".env.local");
  const values = new Map<string, string>();
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) values.set(match[1], match[2]);
  }
  const url = values.get("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = values.get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!url || !anonKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required for e2e tests");
  }
  return { url: url.replace(/\/$/, ""), anonKey };
}

async function rest<T>(path: string): Promise<T> {
  const { url, anonKey } = loadEnv();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  });
  if (!response.ok) {
    throw new Error(`Supabase REST ${path} failed with HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function fetchLiveHomePage(): Promise<LiveHomePage> {
  const pages = await rest<Array<{ id: string; slug: string }>>(
    "pages?select=id,slug&slug=eq.home&status=eq.published",
  );
  const page = pages[0];
  if (!page) throw new Error("No published home page found in the live CMS");

  const [translations, sections] = await Promise.all([
    rest<Array<{ locale: string; title: string | null; excerpt: string | null; seo_title: string | null; seo_description: string | null }>>(
      `page_translations?select=locale,title,excerpt,seo_title,seo_description&page_id=eq.${page.id}`,
    ),
    rest<Array<{ section_key: string; section_type: string; config: Record<string, unknown> }>>(
      `page_sections?select=section_key,section_type,config&page_id=eq.${page.id}&is_enabled=eq.true&order=sort_order.asc`,
    ),
  ]);

  const translation = translations.find((row) => row.locale === "en") ?? translations[0];
  return {
    title: translation?.title ?? null,
    seoTitle: translation?.seo_title ?? null,
    seoDescription: translation?.seo_description ?? null,
    excerpt: translation?.excerpt ?? null,
    sections: sections.map((row) => ({
      key: row.section_key,
      type: row.section_type,
      config: row.config ?? {},
    })),
  };
}

/** Section types the public homepage can render. */
export const RENDERABLE_SECTION_TYPES = new Set([
  "hero",
  "stats",
  "about",
  "programs",
  "impact",
  "kids",
  "stories",
  "news",
  "getin",
  "donate",
  "partners",
  "newsletter",
  "contact",
]);
