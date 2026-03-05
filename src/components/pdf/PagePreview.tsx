"use client";

import { useEffect, useRef } from "react";
import { renderPageToCanvas } from "@/lib/pdf/renderer";
import { usePdfStore } from "@/stores/pdf-store";
import { useUiStore } from "@/stores/ui-store";
import { FileText } from "lucide-react";

interface PagePreviewProps {
  pageId: string;
  overlayRef?: React.RefObject<HTMLCanvasElement | null>;
}

export function PagePreview({ pageId, overlayRef }: PagePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const page = usePdfStore((s) => s.pages.find((p) => p.id === pageId));
  const file = usePdfStore((s) =>
    s.files.find((f) => f.id === page?.fileId)
  );
  const zoom = useUiStore((s) => s.zoom);

  useEffect(() => {
    if (!page || !file || !canvasRef.current) return;

    renderPageToCanvas(file.data, page.pageIndex, canvasRef.current, 1.5 * zoom);
  }, [page, file, zoom]);

  if (!page || !file) {
    return (
      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
        <FileText className="h-16 w-16" />
      </div>
    );
  }

  return (
    <div className="relative inline-block shadow-lg">
      <canvas ref={canvasRef} className="rounded" />
      {overlayRef && (
        <canvas
          ref={overlayRef}
          className="absolute inset-0 pointer-events-none"
        />
      )}
    </div>
  );
}
