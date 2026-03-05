"use client";

import { useCallback, useState } from "react";
import { usePdfDocument } from "@/hooks/usePdfDocument";
import { useRouter } from "@/i18n/navigation";
import { usePdfStore } from "@/stores/pdf-store";
import { useTranslations } from "next-intl";
import { Upload } from "lucide-react";

export function GlobalDropZone({ children }: { children: React.ReactNode }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const { loadFiles } = usePdfDocument();
  const files = usePdfStore((s) => s.files);
  const router = useRouter();
  const t = useTranslations("home");

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const droppedFiles = Array.from(e.dataTransfer.files).filter(
        (f) =>
          f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
      );

      if (droppedFiles.length === 0) return;

      const loaded = await loadFiles(droppedFiles);
      if (loaded === 0) return;

      const totalFiles = files.length + loaded;
      if (totalFiles > 1) {
        router.push("/merge");
      }
    },
    [loadFiles, files.length, router]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        if (e.currentTarget === e.target) setIsDragOver(false);
      }}
      onDrop={handleDrop}
      className="relative"
    >
      {children}

      {isDragOver && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-primary/10 backdrop-blur-sm border-4 border-dashed border-primary/50">
          <div className="flex flex-col items-center gap-3 text-primary">
            <Upload className="h-12 w-12 animate-bounce" />
            <p className="text-lg font-medium">{t("dropzoneActive")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
