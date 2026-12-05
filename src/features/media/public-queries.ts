import { createPublicClient } from "@/lib/supabase/public";
import { getPublicEnv } from "@/lib/env";
import { MEDIA_PUBLIC_BUCKET, publicObjectUrl } from "@/features/media/helpers";

type PublicMedia = {
  /** Public storage URL, or null when the asset is not publicly readable. */
  url: string | null;
  width: number | null;
  height: number | null;
  /** Focal point for responsive cropping: { x, y } in [0, 1]. */
  crop: { x: number; y: number } | null;
  altText: string | null;
  title: string | null;
};

/**
 * Resolve a single media asset's public URL, dimensions, and metadata.
 *
 * Returns null if the asset doesn't exist or is not publicly readable.
 */
export async function getMediaPublicUrl(
  mediaId: string,
): Promise<PublicMedia | null> {
  const supabase = createPublicClient();

  type MediaAssetRow = {
    id: string;
    bucket_id: string;
    object_path: string;
    width: number | null;
    height: number | null;
    crop: unknown;
    alt_text: string | null;
    title: string | null;
  };

  const { data, error } = await supabase
    .from("media_assets")
    .select("id, bucket_id, object_path, width, height, crop, alt_text, title")
    .eq("id", mediaId)
    .eq("bucket_id", MEDIA_PUBLIC_BUCKET)
    .maybeSingle();

  if (error) {
    console.warn("[isnesi] media public url unavailable", { code: error.code });
    return null;
  }

  const row = data as MediaAssetRow | null;
  if (!row) return null;

  const { supabaseUrl } = getPublicEnv();
  return {
    url: publicObjectUrl(supabaseUrl, row.bucket_id, row.object_path),
    width: row.width ?? null,
    height: row.height ?? null,
    crop:
      row.crop && typeof row.crop === "object" && !Array.isArray(row.crop) &&
      typeof (row.crop as { x?: unknown }).x === "number" &&
      typeof (row.crop as { y?: unknown }).y === "number"
        ? { x: (row.crop as { x: number; y: number }).x, y: (row.crop as { x: number; y: number }).y }
        : null,
    altText: row.alt_text ?? null,
    title: row.title ?? null,
  };
}

/**
 * Resolve media asset ids to their public storage URLs and dimensions.
 *
 * Only assets that pass Row Level Security (`public_media_metadata`, i.e.
 * rights-status owned/licensed/permission_recorded in the public bucket) are
 * returned, so the public site never renders a rights-pending or restricted
 * image even if an editor referenced one.
 */
export async function getMediaPublicUrls(
  mediaIds: string[],
): Promise<Record<string, PublicMedia | null>> {
  if (mediaIds.length === 0) return {};

  const supabase = createPublicClient();
  type MediaAssetRow = {
  id: string;
  bucket_id: string;
  object_path: string;
  width: number | null;
  height: number | null;
  crop: unknown;
  alt_text: string | null;
  title: string | null;
};

  const { data, error } = await supabase
    .from("media_assets")
    .select("id, bucket_id, object_path, width, height, crop, alt_text, title")
    .in("id", mediaIds)
    .eq("bucket_id", MEDIA_PUBLIC_BUCKET);

  if (error) {
    console.warn("[isnesi] media public urls unavailable", { code: error.code });
    return {};
  }

  const { supabaseUrl } = getPublicEnv();
  const urls: Record<string, PublicMedia | null> = {};
  const rows = (data ?? []) as MediaAssetRow[];
  for (const row of rows) {
    urls[row.id] = {
      url: publicObjectUrl(supabaseUrl, row.bucket_id, row.object_path),
      width: row.width ?? null,
      height: row.height ?? null,
      crop:
        row.crop && typeof row.crop === "object" && !Array.isArray(row.crop) &&
        typeof (row.crop as { x?: unknown }).x === "number" &&
        typeof (row.crop as { y?: unknown }).y === "number"
          ? { x: (row.crop as { x: number; y: number }).x, y: (row.crop as { x: number; y: number }).y }
          : null,
      altText: row.alt_text ?? null,
      title: row.title ?? null,
    };
  }
  return urls;
}
