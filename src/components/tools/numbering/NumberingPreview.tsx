"use client";

import { useEffect, useRef } from "react";
import { renderPageToCanvas } from "@/lib/pdf/renderer";
import { usePdfStore } from "@/stores/pdf-store";
import type { NumberingOptions } from "@/types/pdf";
import { FileText } from "lucide-react";

interface NumberingPreviewProps {
  pageId: string;
  pageNumber: number;
  totalPages: number;
  options: NumberingOptions;
}

export function NumberingPreview({
  pageId,
  pageNumber,
  totalPages,
  options,
}: NumberingPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const page = usePdfStore((s) => s.pages.find((p) => p.id === pageId));
  const file = usePdfStore((s) => s.files.find((f) => f.id === page?.fileId));

  // Render the PDF page
  useEffect(() => {
    if (!page || !file || !canvasRef.current) return;
    renderPageToCanvas(file.data, page.pageIndex, canvasRef.current, 1.2);
  }, [page, file]);

  // Draw numbering overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay) return;

    overlay.width = canvas.width;
    overlay.height = canvas.height;

    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, overlay.width, overlay.height);

    const text = options.format
      .replace(/\{n\}/g, String(pageNumber))
      .replace(/\{total\}/g, String(totalPages));

    const scaledFontSize = options.fontSize * (canvas.width / 612); // scale relative to letter width
    ctx.font = `${scaledFontSize}px Helvetica, Arial, sans-serif`;
    ctx.globalAlpha = options.opacity;
    ctx.fillStyle = "#000000";

    const textWidth = ctx.measureText(text).width;
    const margin = options.margin * (canvas.width / 612);
    const w = overlay.width;
    const h = overlay.height;

    let x: number;
    let y: number;

    switch (options.position) {
      case "top-left":
        x = margin;
        y = margin + scaledFontSize;
        break;
      case "top-center":
        x = (w - textWidth) / 2;
        y = margin + scaledFontSize;
        break;
      case "top-right":
        x = w - textWidth - margin;
        y = margin + scaledFontSize;
        break;
      case "bottom-left":
        x = margin;
        y = h - margin;
        break;
      case "bottom-center":
        x = (w - textWidth) / 2;
        y = h - margin;
        break;
      case "bottom-right":
        x = w - textWidth - margin;
        y = h - margin;
        break;
    }

    ctx.fillText(text, x, y);
  }, [options, pageNumber, totalPages]);

  if (!page || !file) {
    return (
      <div className="flex h-64 w-full items-center justify-center text-muted-foreground">
        <FileText className="h-16 w-16" />
      </div>
    );
  }

  return (
    <div className="relative inline-block shadow-lg rounded overflow-hidden">
      <canvas ref={canvasRef} className="max-w-full" />
      <canvas
        ref={overlayRef}
        className="absolute inset-0 pointer-events-none"
      />
    </div>
  );
}
