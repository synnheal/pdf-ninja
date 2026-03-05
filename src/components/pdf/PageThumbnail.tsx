"use client";

import { cn } from "@/lib/utils";
import type { PdfPage } from "@/types/pdf";
import { FileText } from "lucide-react";

interface PageThumbnailProps {
  page: PdfPage;
  selected?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "w-20 h-28",
  md: "w-32 h-44",
  lg: "w-40 h-56",
};

export function PageThumbnail({
  page,
  selected,
  onClick,
  className,
  showLabel = true,
  size = "md",
}: PageThumbnailProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex flex-col items-center gap-1 cursor-pointer",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-md border-2 bg-white shadow-sm transition-all",
          sizes[size],
          selected
            ? "border-primary ring-2 ring-primary/30"
            : "border-transparent hover:border-muted-foreground/30"
        )}
      >
        {page.thumbnail ? (
          <img
            src={page.thumbnail}
            alt={page.label}
            className="h-full w-full object-contain"
            style={{
              transform: `rotate(${page.rotation}deg)`,
            }}
            draggable={false}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted">
            <FileText className="h-8 w-8 text-muted-foreground/50" />
          </div>
        )}
      </div>

      {showLabel && (
        <span className="max-w-full truncate text-xs text-muted-foreground">
          {page.label}
        </span>
      )}
    </div>
  );
}
