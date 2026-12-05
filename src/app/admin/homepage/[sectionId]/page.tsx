import { notFound } from "next/navigation";
import Link from "next/link";

import { requireAdmin } from "@/lib/auth/guards";
import { getAdminPage } from "@/features/pages/admin-queries";
import { SectionEditForm } from "@/components/admin/homepage-section-form";
import { MediaPreview } from "@/components/admin/media-preview";

/** Admin section editor page. Fetches the section server-side, then renders
 *  the editable form as a client component that calls the save action. */
export default async function SectionEditPage({
  params,
}: {
  params: Promise<{ sectionId: string }>;
}) {
  const user = await requireAdmin("/admin/homepage");
  if (!user) return null;

  const { sectionId } = await params;

  const page = await getAdminPage("home");
  if (!page) return notFound();

  const section = page.sections.find((s) => s.id === sectionId);
  if (!section) return notFound();

  const config = section.config as Record<string, unknown>;
  const mediaId = typeof config?.mediaId === "string" ? config.mediaId : null;
  const altText = typeof config?.altText === "string" ? config.altText : null;

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <LinkBack />
      <h1 className="mb-6 text-2xl font-extrabold text-brand">
        Edit section: {section.sectionType}
      </h1>

      {/* Show current media preview for hero/about sections */}
      {mediaId && (
        <div className="mb-6">
          <MediaPreview mediaId={mediaId} altText={altText} />
        </div>
      )}

      <SectionEditForm
        pageId={page.id}
        section={
          section as unknown as {
            id: string;
            sectionKey: string;
            sectionType: string;
            sortOrder: number;
            isEnabled: boolean;
            config: Record<string, unknown>;
          }
        }
        initialConfig={config}
      />
    </div>
  );
}

function LinkBack() {
  return (
    <Link
      href="/admin/homepage"
      className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-ink hover:text-brand"
    >
      ← Back to homepage
    </Link>
  );
}