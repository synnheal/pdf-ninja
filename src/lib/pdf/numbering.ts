import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type { NumberingOptions } from "@/types/pdf";

function getPositionCoords(
  position: NumberingOptions["position"],
  pageWidth: number,
  pageHeight: number,
  margin: number
): { x: number; y: number } {
  const positions = {
    "top-left": { x: margin, y: pageHeight - margin },
    "top-center": { x: pageWidth / 2, y: pageHeight - margin },
    "top-right": { x: pageWidth - margin, y: pageHeight - margin },
    "bottom-left": { x: margin, y: margin },
    "bottom-center": { x: pageWidth / 2, y: margin },
    "bottom-right": { x: pageWidth - margin, y: margin },
  };
  return positions[position];
}

export async function addPageNumbers(
  data: ArrayBuffer,
  options: NumberingOptions,
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(data);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const totalPages = pages.length;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const { width, height } = page.getSize();
    const pageNum = options.startNumber + i;

    const text = options.format
      .replace(/\{n\}/g, String(pageNum))
      .replace(/\{total\}/g, String(totalPages + options.startNumber - 1));

    const textWidth = font.widthOfTextAtSize(text, options.fontSize);
    const { x, y } = getPositionCoords(
      options.position,
      width,
      height,
      options.margin
    );

    // Center align for center positions
    const xOffset = options.position.includes("center")
      ? -textWidth / 2
      : options.position.includes("right")
      ? -textWidth
      : 0;

    page.drawText(text, {
      x: x + xOffset,
      y,
      size: options.fontSize,
      font,
      color: rgb(0, 0, 0),
      opacity: options.opacity,
    });

    onProgress?.(((i + 1) / totalPages) * 100);
  }

  return doc.save();
}
