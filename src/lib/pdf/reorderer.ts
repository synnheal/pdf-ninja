import { PDFDocument, degrees } from "pdf-lib";
import type { PdfFile, PdfPage } from "@/types/pdf";

export async function buildReorderedPdf(
  files: PdfFile[],
  pages: PdfPage[],
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  const result = await PDFDocument.create();
  const fileMap = new Map(files.map((f) => [f.id, f]));

  // Group pages by file for efficient copying
  const docCache = new Map<string, PDFDocument>();

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const file = fileMap.get(page.fileId);
    if (!file) continue;

    if (!docCache.has(page.fileId)) {
      docCache.set(page.fileId, await PDFDocument.load(file.data));
    }
    const srcDoc = docCache.get(page.fileId)!;

    const [copiedPage] = await result.copyPages(srcDoc, [page.pageIndex]);

    if (page.rotation !== 0) {
      copiedPage.setRotation(degrees(page.rotation));
    }

    result.addPage(copiedPage);
    onProgress?.(((i + 1) / pages.length) * 100);
  }

  return result.save();
}
