import { loadPdfDocument } from "./loader";

const THUMBNAIL_SCALE = 0.5;
const PREVIEW_SCALE = 1.5;

export async function renderPageToDataUrl(
  data: ArrayBuffer,
  pageIndex: number,
  scale: number = THUMBNAIL_SCALE
): Promise<string> {
  const doc = await loadPdfDocument(data);
  const page = await doc.getPage(pageIndex + 1); // pdfjs is 1-based
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await page.render({ canvas, viewport } as Parameters<typeof page.render>[0]).promise;

  const dataUrl = canvas.toDataURL("image/png");
  doc.destroy();
  return dataUrl;
}

export async function renderPageToCanvas(
  data: ArrayBuffer,
  pageIndex: number,
  canvas: HTMLCanvasElement,
  scale: number = PREVIEW_SCALE
): Promise<{ width: number; height: number }> {
  const doc = await loadPdfDocument(data);
  const page = await doc.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale });

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await page.render({ canvas, viewport } as Parameters<typeof page.render>[0]).promise;

  doc.destroy();
  return { width: viewport.width, height: viewport.height };
}

export async function batchRenderThumbnails(
  data: ArrayBuffer,
  pageIndices: number[],
  scale: number = THUMBNAIL_SCALE,
  concurrency: number = 3
): Promise<Map<number, string>> {
  const results = new Map<number, string>();
  const queue = [...pageIndices];

  const worker = async () => {
    while (queue.length > 0) {
      const idx = queue.shift()!;
      const dataUrl = await renderPageToDataUrl(data, idx, scale);
      results.set(idx, dataUrl);
    }
  };

  const workers = Array.from(
    { length: Math.min(concurrency, queue.length) },
    () => worker()
  );
  await Promise.all(workers);

  return results;
}
