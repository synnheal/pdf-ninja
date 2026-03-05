export function getBaseName(filename: string): string {
  return filename.replace(/\.pdf$/i, "");
}

export function autoSplitName(
  baseName: string,
  startPage: number,
  endPage: number
): string {
  if (startPage === endPage) {
    return `${baseName}_page${startPage}.pdf`;
  }
  return `${baseName}_pages${startPage}-${endPage}.pdf`;
}

export function mergedName(fileNames: string[]): string {
  if (fileNames.length === 0) return "merged.pdf";
  if (fileNames.length === 1) return fileNames[0];
  const base = getBaseName(fileNames[0]);
  return `${base}_merged.pdf`;
}
