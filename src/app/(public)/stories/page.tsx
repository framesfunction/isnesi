import type { Metadata } from "next";

import { parsePageParam, StoriesIndex } from "@/components/public/stories-index";
import { getPublicPage, publicPageTitle } from "@/features/pages/queries";

export const revalidate = 300;

const DESCRIPTION =
  "Stories, news and updates from ISNESI programmes, published after editorial and safeguarding review.";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("stories");
  const title = page?.seoTitle
    ? { absolute: page.seoTitle }
    : (publicPageTitle(page) ?? "Stories & news");
  const description = page?.seoDescription ?? page?.excerpt ?? DESCRIPTION;

  return {
    title,
    description,
    alternates: { canonical: "/stories" },
    openGraph: {
      type: "website",
      title: typeof title === "string" ? title : title.absolute,
      description,
      url: "/stories",
    },
    twitter: {
      card: "summary",
      title: typeof title === "string" ? title : title.absolute,
      description,
    },
  };
}

export default async function StoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  return <StoriesIndex active={null} pageParam={parsePageParam(page)} />;
}
