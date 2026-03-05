"use client";

import { useEffect, useRef } from "react";
import { renderPageToCanvas } from "@/lib/pdf/renderer";
import { usePdfStore } from "@/stores/pdf-store";
import type { WatermarkOptions } from "@/types/pdf";
import { FileText } from "lucide-react";

interface WatermarkPreviewProps {
  pageId: string;
  options: WatermarkOptions;
}

export function WatermarkPreview({ pageId, options }: WatermarkPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const page = usePdfStore((s) => s.pages.find((p) => p.id === pageId));
  const file = usePdfStore((s) => s.files.find((f) => f.id === page?.fileId));

  // Render PDF page
  useEffect(() => {
    if (!page || !file || !canvasRef.current) return;
    renderPageToCanvas(file.data, page.pageIndex, canvasRef.current, 1.2);
  }, [page, file]);

  // Draw watermark overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay) return;

    overlay.width = canvas.width;
    overlay.height = canvas.height;

    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, overlay.width, overlay.height);

    if (options.mode === "text" && options.text) {
      drawTextWatermark(ctx, overlay.width, overlay.height, options);
    }
    // Image watermark preview would require loading the image data into an Image element
    // For simplicity, we show a placeholder message for image mode
    if (options.mode === "image" && options.imageData) {
      drawImageWatermarkPreview(ctx, overlay.width, overlay.height, options);
    }
  }, [options]);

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

function drawTextWatermark(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  options: WatermarkOptions
) {
  const scaledFontSize = options.fontSize * (w / 612);
  ctx.font = `bold ${scaledFontSize}px Helvetica, Arial, sans-serif`;
  ctx.fillStyle = options.color;
  ctx.globalAlpha = options.opacity;

  const textWidth = ctx.measureText(options.text).width;
  const angleRad = (options.angle * Math.PI) / 180;

  if (options.position === "tile") {
    const spacingX = textWidth + 80;
    const spacingY = scaledFontSize + 80;

    ctx.save();
    // Translate to center and rotate the whole context
    for (let y = -h; y < h * 2; y += spacingY) {
      for (let x = -w; x < w * 2; x += spacingX) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angleRad);
        ctx.fillText(options.text, 0, 0);
        ctx.restore();
      }
    }
    ctx.restore();
  } else {
    const pos = getOverlayPosition(options.position, w, h, textWidth, scaledFontSize);
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angleRad);
    ctx.fillText(options.text, 0, 0);
    ctx.restore();
  }
}

function drawImageWatermarkPreview(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  options: WatermarkOptions
) {
  if (!options.imageData) return;

  // Convert ArrayBuffer to blob URL and draw
  const blob = new Blob([options.imageData]);
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = options.opacity;
    const scale = Math.min(w / img.width, h / img.height) * 0.3;
    const imgW = img.width * scale;
    const imgH = img.height * scale;
    const angleRad = (options.angle * Math.PI) / 180;

    if (options.position === "tile") {
      for (let y = 0; y < h; y += imgH + 50) {
        for (let x = 0; x < w; x += imgW + 50) {
          ctx.save();
          ctx.translate(x + imgW / 2, y + imgH / 2);
          ctx.rotate(angleRad);
          ctx.drawImage(img, -imgW / 2, -imgH / 2, imgW, imgH);
          ctx.restore();
        }
      }
    } else {
      const pos = getOverlayPosition(options.position, w, h, imgW, imgH);
      ctx.save();
      ctx.translate(pos.x + imgW / 2, pos.y + imgH / 2);
      ctx.rotate(angleRad);
      ctx.drawImage(img, -imgW / 2, -imgH / 2, imgW, imgH);
      ctx.restore();
    }

    URL.revokeObjectURL(url);
  };
  img.src = url;
}

function getOverlayPosition(
  position: string,
  w: number,
  h: number,
  objW: number,
  objH: number
): { x: number; y: number } {
  const margin = 30;
  switch (position) {
    case "center":
      return { x: (w - objW) / 2, y: (h + objH) / 2 };
    case "top-left":
      return { x: margin, y: margin + objH };
    case "top-right":
      return { x: w - objW - margin, y: margin + objH };
    case "bottom-left":
      return { x: margin, y: h - margin };
    case "bottom-right":
      return { x: w - objW - margin, y: h - margin };
    default:
      return { x: (w - objW) / 2, y: (h + objH) / 2 };
  }
}
