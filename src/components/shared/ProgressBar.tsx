"use client";

import { useUiStore } from "@/stores/ui-store";

export function ProgressBar() {
  const processing = useUiStore((s) => s.processing);
  const progress = useUiStore((s) => s.progress);

  if (!processing) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-1 bg-muted">
      <div
        className="h-full bg-primary transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
