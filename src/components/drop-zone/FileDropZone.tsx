"use client";

import { useTranslations } from "next-intl";
import { useDropZone } from "@/hooks/useDropZone";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileDropZoneProps {
  onFiles: (files: File[]) => void;
  className?: string;
  compact?: boolean;
}

export function FileDropZone({ onFiles, className, compact }: FileDropZoneProps) {
  const t = useTranslations("home");
  const { isDragOver, onDragOver, onDragLeave, onDrop, openFilePicker } =
    useDropZone({ onFiles });

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={openFilePicker}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all",
        isDragOver
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50",
        compact ? "gap-2 p-6" : "gap-4 p-12",
        className
      )}
    >
      <Upload
        className={cn(
          "text-muted-foreground",
          compact ? "h-6 w-6" : "h-10 w-10"
        )}
      />
      <p
        className={cn(
          "text-center text-muted-foreground",
          compact ? "text-sm" : "text-base"
        )}
      >
        {isDragOver ? t("dropzoneActive") : t("dropzone")}
      </p>
    </div>
  );
}
