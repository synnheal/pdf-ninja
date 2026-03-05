"use client";

import { useEffect, useRef } from "react";
import { usePdfStore } from "@/stores/pdf-store";
import { batchRenderThumbnails } from "@/lib/pdf/renderer";

export function useThumbnails() {
  const files = usePdfStore((s) => s.files);
  const pages = usePdfStore((s) => s.pages);
  const updatePageThumbnail = usePdfStore((s) => s.updatePageThumbnail);
  const renderedRef = useRef(new Set<string>());

  useEffect(() => {
    const renderMissing = async () => {
      for (const file of files) {
        const filePages = pages.filter(
          (p) => p.fileId === file.id && !p.thumbnail && !renderedRef.current.has(p.id)
        );

        if (filePages.length === 0) continue;

        // Mark as being rendered
        for (const p of filePages) renderedRef.current.add(p.id);

        const indices = filePages.map((p) => p.pageIndex);
        const thumbnails = await batchRenderThumbnails(file.data, indices);

        for (const page of filePages) {
          const thumb = thumbnails.get(page.pageIndex);
          if (thumb) {
            updatePageThumbnail(page.id, thumb);
          }
        }
      }
    };

    renderMissing();
  }, [files, pages, updatePageThumbnail]);
}
