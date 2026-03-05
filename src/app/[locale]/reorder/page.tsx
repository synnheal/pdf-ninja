"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { usePdfStore } from "@/stores/pdf-store";
import { useUiStore } from "@/stores/ui-store";
import { usePdfDocument } from "@/hooks/usePdfDocument";
import { useThumbnails } from "@/hooks/useThumbnails";
import { useUndoRedo } from "@/hooks/useUndoRedo";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { buildReorderedPdf } from "@/lib/pdf/reorderer";
import { downloadBlob } from "@/lib/utils/file";
import { getBaseName } from "@/lib/utils/naming";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { FileDropZone } from "@/components/drop-zone/FileDropZone";
import { ThumbnailGrid } from "@/components/pdf/ThumbnailGrid";
import { ReorderToolbar } from "@/components/tools/reorder/ReorderToolbar";
import { UndoRedoControls } from "@/components/shared/UndoRedoControls";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { ExportDialog } from "@/components/export/ExportDialog";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Download } from "lucide-react";

export default function ReorderPage() {
  const t = useTranslations("tools.reorder");
  const files = usePdfStore((s) => s.files);
  const pages = usePdfStore((s) => s.pages);
  const rotateSelectedPages = usePdfStore((s) => s.rotateSelectedPages);
  const removeSelectedPages = usePdfStore((s) => s.removeSelectedPages);
  const duplicateSelectedPages = usePdfStore((s) => s.duplicateSelectedPages);
  const { loadFiles } = usePdfDocument();
  const setProcessing = useUiStore((s) => s.setProcessing);
  const setProgress = useUiStore((s) => s.setProgress);
  const { saveSnapshot, undo, redo } = useUndoRedo();
  const [exportOpen, setExportOpen] = useState(false);

  useThumbnails();

  const shortcuts = useMemo(
    () => ({
      delete: () => {
        saveSnapshot();
        removeSelectedPages();
      },
      backspace: () => {
        saveSnapshot();
        removeSelectedPages();
      },
      "ctrl+d": () => {
        saveSnapshot();
        duplicateSelectedPages();
      },
      r: () => {
        saveSnapshot();
        rotateSelectedPages(90);
      },
      "ctrl+z": undo,
      "ctrl+shift+z": redo,
    }),
    [saveSnapshot, removeSelectedPages, duplicateSelectedPages, rotateSelectedPages, undo, redo]
  );

  useKeyboardShortcuts(shortcuts);

  const file = files[0];

  const handleExport = async (filename: string) => {
    if (!file) return;
    setProcessing(true);
    try {
      const data = await buildReorderedPdf(files, pages, (p) =>
        setProgress(p)
      );
      downloadBlob(data, filename);
    } finally {
      setProcessing(false);
      setExportOpen(false);
    }
  };

  return (
    <WorkspaceLayout>
      <ProgressBar />
      <div className="space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
            <ArrowUpDown className="h-6 w-6 text-orange-500" />
            {t("title")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("description")}</p>
        </div>

        {!file ? (
          <div className="mx-auto max-w-2xl">
            <FileDropZone onFiles={loadFiles} />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between flex-wrap gap-2 px-4">
              <ReorderToolbar onBeforeAction={saveSnapshot} />
              <div className="flex items-center gap-2">
                <UndoRedoControls />
                <Button onClick={() => setExportOpen(true)}>
                  <Download className="mr-2 h-4 w-4" />
                  {t("exportButton")}
                </Button>
              </div>
            </div>

            <ThumbnailGrid />
          </>
        )}
      </div>

      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        defaultFilename={file ? `${getBaseName(file.name)}_reordered.pdf` : "reordered.pdf"}
        onExport={handleExport}
      />
    </WorkspaceLayout>
  );
}
