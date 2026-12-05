"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2, ImageIcon } from "lucide-react";

import { getMediaPublicUrl } from "@/features/media/queries";

interface MediaPreviewProps {
  mediaId: string;
  altText?: string | null;
}

export function MediaPreview({ mediaId, altText }: MediaPreviewProps) {
  const [media, setMedia] = useState<{
    publicUrl?: string | null;
    altText: string | null;
    width?: number;
    height?: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadMedia() {
      try {
        const data = await getMediaPublicUrl(mediaId);
        if (!cancelled && data) {
          setMedia({
            publicUrl: data.url ?? null,
            altText: data.altText ?? null,
          });
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMedia();

    return () => {
      cancelled = true;
    };
  }, [mediaId]);

  if (loading) {
    return (
      <div className="rounded-xl border border-line bg-white p-4">
        <div className="flex items-center gap-3">
          <Loader2 className="size-5 animate-spin text-ink-muted" />
          <span className="text-sm text-ink-muted">Loading media...</span>
        </div>
      </div>
    );
  }

  if (error || !media?.publicUrl) {
    return (
      <div className="rounded-xl border border-line bg-white p-4">
        <div className="flex items-center gap-3">
          <ImageIcon className="size-5 text-ink-muted" />
          <div>
            <p className="text-sm font-medium text-ink">Media not found</p>
            <p className="text-xs text-ink-muted">
              The selected asset may have been removed or is not published.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="flex items-center gap-4">
        {media.publicUrl ? (
          <Image
            src={media.publicUrl}
            alt={media.altText ?? altText ?? "Section image"}
            width={80}
            height={80}
            className="rounded-lg object-cover"
            onError={() => setError(true)}
          />
        ) : (
          <div className="size-10 rounded-lg bg-ink/5 flex items-center justify-center">
            <ImageIcon className="size-5 text-ink-muted" />
          </div>
        )}
        <div className="flex-1">
          <p className="text-sm font-medium text-ink">
            {media.altText ?? altText ? "Hero image" : "No image selected"}
          </p>
          <p className="text-xs text-ink-muted">
            {media.altText ?? altText ? media.altText : "Click the media picker to choose an image"}
          </p>
        </div>
      </div>
    </div>
  );
}