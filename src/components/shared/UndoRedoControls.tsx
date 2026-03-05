"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Undo2, Redo2 } from "lucide-react";
import { useUndoRedo } from "@/hooks/useUndoRedo";

export function UndoRedoControls() {
  const t = useTranslations("shared");
  const { undo, redo, canUndo, canRedo } = useUndoRedo();

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        onClick={undo}
        disabled={!canUndo}
        title={t("undo")}
      >
        <Undo2 className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={redo}
        disabled={!canRedo}
        title={t("redo")}
      >
        <Redo2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
