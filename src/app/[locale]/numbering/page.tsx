"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { usePdfStore } from "@/stores/pdf-store";
import { useUiStore } from "@/stores/ui-store";
import { usePdfDocument } from "@/hooks/usePdfDocument";
import { useThumbnails } from "@/hooks/useThumbnails";
import { addPageNumbers } from "@/lib/pdf/numbering";
import { downloadBlob } from "@/lib/utils/file";
import { getBaseName } from "@/lib/utils/naming";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { FileDropZone } from "@/components/drop-zone/FileDropZone";
import { NumberingOptionsPanel } from "@/components/tools/numbering/NumberingOptions";
import { NumberingPreview } from "@/components/tools/numbering/NumberingPreview";
import { ExportDialog } from "@/components/export/ExportDialog";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Hash, ChevronLeft, ChevronRight } from "lucide-react";
import type { NumberingOptions } from "@/types/pdf";

const defaultOptions: NumberingOptions = {
  position: "bottom-center",
  format: "Page {n} / {total}",
  startNumber: 1,
  fontSize: 12,
  opacity: 0.7,
  margin: 30,
};

export default function NumberingPage() {
  const t = useTranslations("tools.numbering");
  const files = usePdfStore((s) => s.files);
  const pages = usePdfStore((s) => s.pages);
  const { loadFiles } = usePdfDocument();
  const setProcessing = useUiStore((s) => s.setProcessing);
  const setProgress = useUiStore((s) => s.setProgress);

  const [options, setOptions] = useState<NumberingOptions>(defaultOptions);
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);

  useThumbnails();

  const file = files[0];
  const currentPage = pages[currentPageIdx];
  const totalPages = file?.pageCount ?? 0;

  const handleExport = async (filename: string) => {
    if (!file) return;
    setProcessing(true);
    try {
      const data = await addPageNumbers(file.data, options, (p) =>
        setProgress(p)
      );
      downloadBlob(data, filename);
    } finally {
      setProcessing(false);
      setExportOpen(false);
    }
  };

  if (!file) {
    return (
      <WorkspaceLayout>
        <div className="mx-auto max-w-2xl space-y-6 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
              <Hash className="h-6 w-6 text-purple-500" />
              {t("title")}
            </h1>
            <p className="text-muted-foreground mt-1">{t("description")}</p>
          </div>
          <FileDropZone onFiles={loadFiles} />
        </div>
      </WorkspaceLayout>
    );
  }

  return (
    <>
      <ProgressBar />
      <WorkspaceLayout
        preview={
          <div className="flex flex-col items-center gap-4">
            {currentPage && (
              <NumberingPreview
                pageId={currentPage.id}
                pageNumber={options.startNumber + currentPageIdx}
                totalPages={totalPages + options.startNumber - 1}
                options={options}
              />
            )}
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                disabled={currentPageIdx === 0}
                onClick={() => setCurrentPageIdx((i) => i - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">
                {currentPageIdx + 1} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                disabled={currentPageIdx >= totalPages - 1}
                onClick={() => setCurrentPageIdx((i) => i + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        }
        options={
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("title")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <NumberingOptionsPanel options={options} onChange={setOptions} />
              <Button
                className="w-full"
                onClick={() => setExportOpen(true)}
              >
                {t("applyButton")}
              </Button>
            </CardContent>
          </Card>
        }
      />
      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        defaultFilename={`${getBaseName(file.name)}_numbered.pdf`}
        onExport={handleExport}
      />
    </>
  );
}
