import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminPage } from "@/features/pages/admin-queries";
import { getSiteSettings } from "@/lib/settings";
import { toggleSectionVisibilityAction } from "@/features/pages/actions";
import { reorderSectionAction } from "@/features/pages/actions";
import { deleteSectionAction } from "@/features/pages/actions";
import { publishPageAction } from "@/features/pages/actions";
import { unpublishPageAction } from "@/features/pages/actions";
import { ActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

/** Admin homepage editor: list, toggle, reorder, publish the home page sections. */
export default async function HomepageEditorPage() {
  const user = await requireAdmin("/admin/homepage");
  if (!user) return null;

  const page = await getAdminPage("home");
  if (!page) return notFound();

  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <AdminPageHeader
        title="Homepage editor"
        description="Edit the sections that make up the ISNESI homepage. Publish when ready."
      />

      <div className="mt-6 flex items-center justify-between gap-3">
        <Badge variant={page.status === "published" ? "success" : "neutral"}>
          Page: {page.status}
        </Badge>
        <ActionButton
          action={publishPageAction}
          hidden={{ pageId: page.id }}
          label="Publish homepage"
          disabled={page.status === "published"}
        />
        <ActionButton
          action={unpublishPageAction}
          hidden={{ pageId: page.id }}
          label="Unpublish"
          disabled={page.status !== "published"}
          variant="danger"
        />
        <Link
          href="/admin/media"
          className="rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink shadow-sm hover:bg-muted transition-colors"
        >
          Media library
        </Link>
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-muted">Sections</h2>
        <div className="mt-4 space-y-3">
          {page.sections.map((section, order) => (
            <SectionRow
              key={section.id}
              pageId={page.id}
              section={section}
              order={order}
            />
          ))}
        </div>
      </div>

      {settings.seoTitle && (
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-sm text-ink-muted">
            SEO title: <code className="text-ink">{settings.seoTitle}</code>
          </p>
        </div>
      )}
    </div>
  );
}

function SectionRow({
  pageId,
  section,
  order,
}: {
  pageId: string;
  section: { id: string; sectionKey: string; sectionType: string; sortOrder: number; isEnabled: boolean; config: unknown };
  order: number;
}) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <Link
          href={`/admin/homepage/${section.id}`}
          className="font-display text-sm font-extrabold text-brand hover:underline"
        >
          {section.sectionKey}
        </Link>
        <Badge variant="neutral" className="text-xs">
          {section.sectionType}
        </Badge>
        <span className="text-xs text-ink-muted">#{section.sortOrder}</span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          {section.isEnabled ? "Enabled" : "Hidden"}
        </label>

        <ActionButton
          action={toggleSectionVisibilityAction}
          hidden={{
            pageId,
            sectionId: section.id,
            isEnabled: !section.isEnabled,
          }}
          label={section.isEnabled ? "Hide" : "Show"}
          variant={section.isEnabled ? "danger" : "default"}
        />

        {order > 0 && (
          <ActionButton
            action={reorderSectionAction}
            hidden={{ pageId, sectionId: section.id, direction: "up" }}
            label="Up"
          />
        )}
        <ActionButton
          action={reorderSectionAction}
          hidden={{ pageId, sectionId: section.id, direction: "down" }}
          label="Down"
        />

        <ActionButton
          action={deleteSectionAction}
          hidden={{ pageId, sectionId: section.id }}
          label="Delete"
          variant="danger"
        />
      </div>
    </div>
  );
}
