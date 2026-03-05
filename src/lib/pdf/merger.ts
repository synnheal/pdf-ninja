import { PDFDocument } from "pdf-lib";
import type { PdfFile } from "@/types/pdf";

export async function mergePdfs(
  files: PdfFile[],
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  const total = files.length;

  for (let i = 0; i < files.length; i++) {
    const src = await PDFDocument.load(files[i].data);
    const indices = src.getPageIndices();
    const copiedPages = await merged.copyPages(src, indices);
    for (const page of copiedPages) {
      merged.addPage(page);
    }
    onProgress?.(((i + 1) / total) * 100);
  }

  return merged.save();
}
