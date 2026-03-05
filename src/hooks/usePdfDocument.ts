"use client";

import { useCallback } from "react";
import { usePdfStore } from "@/stores/pdf-store";
import { validateAndLoadPdf } from "@/lib/pdf/loader";
import { toast } from "sonner";

export function usePdfDocument() {
  const addFiles = usePdfStore((s) => s.addFiles);
  const addPages = usePdfStore((s) => s.addPages);
  const files = usePdfStore((s) => s.files);
  const pages = usePdfStore((s) => s.pages);

  const loadFiles = useCallback(
    async (inputFiles: File[]) => {
      const newFiles = [];
      const newPages = [];

      for (const file of inputFiles) {
        try {
          const { pdfFile, pages: filePages } =
            await validateAndLoadPdf(file);
          newFiles.push(pdfFile);
          newPages.push(...filePages);
        } catch (e: unknown) {
          const message = e instanceof Error ? e.message : "Unknown error";
          switch (message) {
            case "NOT_PDF":
              toast.error("Only PDF files are accepted");
              break;
            case "PROTECTED":
              toast.error(`${file.name} is password-protected`);
              break;
            case "CORRUPTED":
              toast.error(`${file.name} appears to be corrupted`);
              break;
            default:
              toast.error(`Failed to load ${file.name}`);
          }
        }
      }

      if (newFiles.length > 0) {
        addFiles(newFiles);
        addPages(newPages);
      }

      return newFiles.length;
    },
    [addFiles, addPages]
  );

  return { files, pages, loadFiles };
}
