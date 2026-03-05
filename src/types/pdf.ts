export interface PdfFile {
  id: string;
  name: string;
  size: number;
  data: ArrayBuffer;
  pageCount: number;
}

export interface PdfPage {
  id: string;
  fileId: string;
  pageIndex: number; // 0-based index in original file
  rotation: number; // 0, 90, 180, 270
  thumbnail?: string; // data URL
  label: string; // display label e.g. "Doc1 - Page 3"
}

export interface PageRange {
  start: number; // 1-based
  end: number; // 1-based inclusive
}

export type SplitMode = "ranges" | "specific" | "every";

export interface SplitOptions {
  mode: SplitMode;
  ranges: PageRange[]; // for "ranges" mode
  pages: number[]; // for "specific" mode
  everyN: number; // for "every" mode (split every N pages)
}

export type NumberPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface NumberingOptions {
  position: NumberPosition;
  format: string; // e.g. "Page {n}" or "{n} / {total}"
  startNumber: number;
  fontSize: number;
  opacity: number;
  margin: number;
}

export type WatermarkMode = "text" | "image";
export type WatermarkPosition = "tile" | "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface WatermarkOptions {
  mode: WatermarkMode;
  text: string;
  imageData?: ArrayBuffer;
  imageName?: string;
  opacity: number;
  angle: number; // degrees
  position: WatermarkPosition;
  fontSize: number;
  pageRange: string; // "all" or "1-3, 5"
  color: string; // hex color
}
