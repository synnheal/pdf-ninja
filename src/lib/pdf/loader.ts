import type { PdfFile, PdfPage } from "@/types/pdf";
import { v4 as uuid } from "uuid";

let pdfjsLib: typeof import("pdfjs-dist") | null = null;

async function getPdfjs() {
  if (pdfjsLib) return pdfjsLib;
  pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.mjs",
    import.meta.url
  ).toString();
  return pdfjsLib;
}

export async function validateAndLoadPdf(
  file: File
): Promise<{ pdfFile: PdfFile; pages: PdfPage[] }> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("NOT_PDF");
  }

  const data = await file.arrayBuffer();
  const pdfjs = await getPdfjs();

  let doc;
  try {
    doc = await pdfjs.getDocument({ data: data.slice(0) }).promise;
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    if (message.includes("password")) {
      throw new Error("PROTECTED");
    }
    throw new Error("CORRUPTED");
  }

  const fileId = uuid();
  const baseName = file.name.replace(/\.pdf$/i, "");
  const pageCount = doc.numPages;

  const pages: PdfPage[] = [];
  for (let i = 0; i < pageCount; i++) {
    pages.push({
      id: `${fileId}-page-${i}`,
      fileId,
      pageIndex: i,
      rotation: 0,
      label: `${baseName} - Page ${i + 1}`,
    });
  }

  const pdfFile: PdfFile = {
    id: fileId,
    name: file.name,
    size: file.size,
    data,
    pageCount,
  };

  doc.destroy();

  return { pdfFile, pages };
}

export async function loadPdfDocument(data: ArrayBuffer) {
  const pdfjs = await getPdfjs();
  return pdfjs.getDocument({ data: data.slice(0) }).promise;
}
