import { PDFDocument } from "pdf-lib";
import type { PageRange, SplitOptions } from "@/types/pdf";

export interface SplitResult {
  name: string;
  data: Uint8Array;
}

function expandRanges(ranges: PageRange[], totalPages: number): number[][] {
  return ranges.map((range) => {
    const start = Math.max(1, Math.min(range.start, totalPages));
    const end = Math.max(start, Math.min(range.end, totalPages));
    const pages: number[] = [];
    for (let i = start; i <= end; i++) {
      pages.push(i - 1); // convert to 0-based
    }
    return pages;
  });
}

function expandEveryN(totalPages: number, n: number): number[][] {
  const groups: number[][] = [];
  for (let i = 0; i < totalPages; i += n) {
    const group: number[] = [];
    for (let j = i; j < Math.min(i + n, totalPages); j++) {
      group.push(j);
    }
    groups.push(group);
  }
  return groups;
}

export async function splitPdf(
  data: ArrayBuffer,
  baseName: string,
  options: SplitOptions,
  onProgress?: (progress: number) => void
): Promise<SplitResult[]> {
  const src = await PDFDocument.load(data);
  const totalPages = src.getPageCount();
  let pageGroups: number[][];

  switch (options.mode) {
    case "ranges":
      pageGroups = expandRanges(options.ranges, totalPages);
      break;
    case "specific":
      pageGroups = options.pages.map((p) => [p - 1]); // each page is its own doc
      break;
    case "every":
      pageGroups = expandEveryN(totalPages, options.everyN);
      break;
  }

  const results: SplitResult[] = [];
  for (let i = 0; i < pageGroups.length; i++) {
    const doc = await PDFDocument.create();
    const copied = await doc.copyPages(src, pageGroups[i]);
    for (const page of copied) {
      doc.addPage(page);
    }

    const first = pageGroups[i][0] + 1;
    const last = pageGroups[i][pageGroups[i].length - 1] + 1;
    const name =
      first === last
        ? `${baseName}_page${first}.pdf`
        : `${baseName}_pages${first}-${last}.pdf`;

    results.push({ name, data: await doc.save() });
    onProgress?.(((i + 1) / pageGroups.length) * 100);
  }

  return results;
}
