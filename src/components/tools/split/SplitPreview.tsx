"use client";

import { usePdfStore } from "@/stores/pdf-store";
import { PageThumbnail } from "@/components/pdf/PageThumbnail";
import { cn } from "@/lib/utils";

interface SplitPreviewProps {
  highlightedPages: Set<number>; // 0-based indices
}

export function SplitPreview({ highlightedPages }: SplitPreviewProps) {
  const pages = usePdfStore((s) => s.pages);

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 p-4">
      {pages.map((page, idx) => (
        <div
          key={page.id}
          className={cn(
            "rounded-lg p-1 transition-colors",
            highlightedPages.has(idx)
              ? "bg-primary/10 ring-2 ring-primary/40"
              : "opacity-40"
          )}
        >
          <PageThumbnail page={page} size="sm" showLabel />
        </div>
      ))}
    </div>
  );
}
