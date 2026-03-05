"use client";

import { useCallback, useState } from "react";

interface UseDropZoneOptions {
  onFiles: (files: File[]) => void;
  accept?: string;
}

export function useDropZone({ onFiles, accept = ".pdf" }: UseDropZoneOptions) {
  const [isDragOver, setIsDragOver] = useState(false);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const files = Array.from(e.dataTransfer.files).filter((f) => {
        if (accept === ".pdf") {
          return (
            f.type === "application/pdf" ||
            f.name.toLowerCase().endsWith(".pdf")
          );
        }
        return true;
      });

      if (files.length > 0) {
        onFiles(files);
      }
    },
    [onFiles, accept]
  );

  const openFilePicker = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.multiple = true;
    input.onchange = () => {
      if (input.files) {
        onFiles(Array.from(input.files));
      }
    };
    input.click();
  }, [onFiles, accept]);

  return { isDragOver, onDragOver, onDragLeave, onDrop, openFilePicker };
}
