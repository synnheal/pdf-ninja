import type { PageRange } from "@/types/pdf";

/**
 * Parse a range string like "1-3, 5, 7-9" into PageRange objects.
 */
export function parseRangeString(input: string): PageRange[] {
  const ranges: PageRange[] = [];
  const parts = input.split(",").map((s) => s.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end) && start > 0 && end >= start) {
        ranges.push({ start, end });
      }
    } else {
      const num = parseInt(part, 10);
      if (!isNaN(num) && num > 0) {
        ranges.push({ start: num, end: num });
      }
    }
  }

  return ranges;
}

/**
 * Parse range string and return flat array of 1-based page numbers.
 */
export function parseRanges(input: string, maxPage: number): number[] {
  const ranges = parseRangeString(input);
  const pages: number[] = [];

  for (const range of ranges) {
    const start = Math.min(range.start, maxPage);
    const end = Math.min(range.end, maxPage);
    for (let i = start; i <= end; i++) {
      if (!pages.includes(i)) {
        pages.push(i);
      }
    }
  }

  return pages.sort((a, b) => a - b);
}

/**
 * Validate a range string against a total page count.
 */
export function validateRangeString(input: string, totalPages: number): string | null {
  if (!input.trim()) return "Please enter page ranges";

  const parts = input.split(",").map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (isNaN(start) || isNaN(end)) return `Invalid range: ${part}`;
      if (start < 1 || end < 1) return "Page numbers must be positive";
      if (start > totalPages || end > totalPages)
        return `Page ${Math.max(start, end)} exceeds total (${totalPages})`;
      if (end < start) return `Invalid range: ${part} (end < start)`;
    } else {
      const num = parseInt(part, 10);
      if (isNaN(num)) return `Invalid page number: ${part}`;
      if (num < 1) return "Page numbers must be positive";
      if (num > totalPages)
        return `Page ${num} exceeds total (${totalPages})`;
    }
  }

  return null;
}
