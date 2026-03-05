import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import type { WatermarkOptions } from "@/types/pdf";
import { parseRanges } from "@/lib/utils/range-parser";

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255,
  };
}

export async function addTextWatermark(
  data: ArrayBuffer,
  options: WatermarkOptions,
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(data);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const totalPages = pages.length;
  const { r, g, b } = hexToRgb(options.color);
  const color = rgb(r, g, b);

  const targetPages =
    options.pageRange === "all"
      ? pages.map((_, i) => i)
      : parseRanges(options.pageRange, totalPages).map((n) => n - 1);

  for (let idx = 0; idx < targetPages.length; idx++) {
    const pageIdx = targetPages[idx];
    const page = pages[pageIdx];
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize);

    if (options.position === "tile") {
      const spacingX = textWidth + 100;
      const spacingY = options.fontSize + 100;
      for (let y = -height; y < height * 2; y += spacingY) {
        for (let x = -width; x < width * 2; x += spacingX) {
          page.drawText(options.text, {
            x,
            y,
            size: options.fontSize,
            font,
            color,
            opacity: options.opacity,
            rotate: degrees(options.angle),
          });
        }
      }
    } else {
      const pos = getWatermarkPosition(
        options.position,
        width,
        height,
        textWidth,
        options.fontSize
      );
      page.drawText(options.text, {
        x: pos.x,
        y: pos.y,
        size: options.fontSize,
        font,
        color,
        opacity: options.opacity,
        rotate: degrees(options.angle),
      });
    }

    onProgress?.(((idx + 1) / targetPages.length) * 100);
  }

  return doc.save();
}

export async function addImageWatermark(
  data: ArrayBuffer,
  options: WatermarkOptions,
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  if (!options.imageData) throw new Error("No image data provided");

  const doc = await PDFDocument.load(data);
  const pages = doc.getPages();
  const totalPages = pages.length;

  const isPng = options.imageName?.toLowerCase().endsWith(".png");
  const image = isPng
    ? await doc.embedPng(options.imageData)
    : await doc.embedJpg(options.imageData);

  const targetPages =
    options.pageRange === "all"
      ? pages.map((_, i) => i)
      : parseRanges(options.pageRange, totalPages).map((n) => n - 1);

  for (let idx = 0; idx < targetPages.length; idx++) {
    const pageIdx = targetPages[idx];
    const page = pages[pageIdx];
    const { width, height } = page.getSize();

    const imgDims = image.scale(0.5);
    const imgWidth = imgDims.width;
    const imgHeight = imgDims.height;

    if (options.position === "tile") {
      const spacingX = imgWidth + 50;
      const spacingY = imgHeight + 50;
      for (let y = 0; y < height; y += spacingY) {
        for (let x = 0; x < width; x += spacingX) {
          page.drawImage(image, {
            x,
            y,
            width: imgWidth,
            height: imgHeight,
            opacity: options.opacity,
            rotate: degrees(options.angle),
          });
        }
      }
    } else {
      const pos = getWatermarkPosition(
        options.position,
        width,
        height,
        imgWidth,
        imgHeight
      );
      page.drawImage(image, {
        x: pos.x,
        y: pos.y,
        width: imgWidth,
        height: imgHeight,
        opacity: options.opacity,
        rotate: degrees(options.angle),
      });
    }

    onProgress?.(((idx + 1) / targetPages.length) * 100);
  }

  return doc.save();
}

function getWatermarkPosition(
  position: string,
  pageW: number,
  pageH: number,
  objW: number,
  objH: number
): { x: number; y: number } {
  const margin = 40;
  switch (position) {
    case "center":
      return { x: (pageW - objW) / 2, y: (pageH - objH) / 2 };
    case "top-left":
      return { x: margin, y: pageH - objH - margin };
    case "top-right":
      return { x: pageW - objW - margin, y: pageH - objH - margin };
    case "bottom-left":
      return { x: margin, y: margin };
    case "bottom-right":
      return { x: pageW - objW - margin, y: margin };
    default:
      return { x: (pageW - objW) / 2, y: (pageH - objH) / 2 };
  }
}
