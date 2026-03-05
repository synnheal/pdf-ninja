"use client";

import { useTranslations } from "next-intl";
import { usePdfStore } from "@/stores/pdf-store";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  RotateCw,
  RotateCcw,
  Trash2,
  Copy,
  CheckSquare,
  Square,
} from "lucide-react";

interface ReorderToolbarProps {
  onBeforeAction: () => void;
}

export function ReorderToolbar({ onBeforeAction }: ReorderToolbarProps) {
  const t = useTranslations("tools.reorder");
  const selectedPageIds = usePdfStore((s) => s.selectedPageIds);
  const rotateSelectedPages = usePdfStore((s) => s.rotateSelectedPages);
  const removeSelectedPages = usePdfStore((s) => s.removeSelectedPages);
  const duplicateSelectedPages = usePdfStore((s) => s.duplicateSelectedPages);
  const selectAll = usePdfStore((s) => s.selectAll);
  const deselectAll = usePdfStore((s) => s.deselectAll);

  const hasSelection = selectedPageIds.size > 0;

  const withSnapshot = (action: () => void) => {
    onBeforeAction();
    action();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={!hasSelection}
        onClick={() => withSnapshot(() => rotateSelectedPages(90))}
      >
        <RotateCw className="mr-1.5 h-3.5 w-3.5" />
        {t("rotate")}
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={!hasSelection}
        onClick={() => withSnapshot(() => rotateSelectedPages(-90))}
      >
        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
      </Button>

      <Separator orientation="vertical" className="h-6" />

      <Button
        variant="outline"
        size="sm"
        disabled={!hasSelection}
        onClick={() => withSnapshot(() => removeSelectedPages())}
      >
        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
        {t("delete")}
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={!hasSelection}
        onClick={() => withSnapshot(() => duplicateSelectedPages())}
      >
        <Copy className="mr-1.5 h-3.5 w-3.5" />
        {t("duplicate")}
      </Button>

      <Separator orientation="vertical" className="h-6" />

      <Button variant="ghost" size="sm" onClick={selectAll}>
        <CheckSquare className="mr-1.5 h-3.5 w-3.5" />
        {t("selectAll")}
      </Button>
      <Button variant="ghost" size="sm" onClick={deselectAll}>
        <Square className="mr-1.5 h-3.5 w-3.5" />
        {t("deselectAll")}
      </Button>

      {hasSelection && (
        <span className="text-xs text-muted-foreground ml-2">
          {selectedPageIds.size} selected
        </span>
      )}
    </div>
  );
}
