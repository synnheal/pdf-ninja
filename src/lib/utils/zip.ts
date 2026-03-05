import JSZip from "jszip";
import { downloadFile } from "./file";

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

export async function downloadAsZip(
  entries: ZipEntry[],
  zipName: string
): Promise<void> {
  const zip = new JSZip();

  for (const entry of entries) {
    zip.file(entry.name, entry.data);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  downloadFile(blob, zipName);
}
