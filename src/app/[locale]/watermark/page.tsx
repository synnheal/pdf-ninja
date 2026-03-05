"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { usePdfStore } from "@/stores/pdf-store";
import { useUiStore } from "@/stores/ui-store";
import { usePdfDocument } from "@/hooks/usePdfDocument";
import { useThumbnails } from "@/hooks/useThumbnails";
import { addTextWatermark, addImageWatermark } from "@/lib/pdf/watermark";
import { downloadBlob } from "@/lib/utils/file";
import { getBaseName } from "@/lib/utils/naming";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { FileDropZone } from "@/components/drop-zone/FileDropZone";
import { WatermarkOptionsPanel } from "@/components/tools/watermark/WatermarkOptions";
import { WatermarkPreview } from "@/components/tools/watermark/WatermarkPreview";
import { ExportDialog } from "@/components/export/ExportDialog";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stamp, ChevronLeft, ChevronRight } from "lucide-react";
import type { WatermarkOptions } from "@/types/pdf";

const defaultOptions: WatermarkOptions = {
  mode: "text",
  text: "DRAFT",
  opacity: 0.15,
  angle: 45,
  position: "tile",
  fontSize: 48,
  pageRange: "all",
  color: "#6b7280",
};

export default function WatermarkPage() {
  const t = useTranslations("tools.watermark");
  const files = usePdfStore((s) => s.files);
  const pages = usePdfStore((s) => s.pages);
  const { loadFiles } = usePdfDocument();
  const setProcessing = useUiStore((s) => s.setProcessing);
  const setProgress = useUiStore((s) => s.setProgress);

  const [options, setOptions] = useState<WatermarkOptions>(defaultOptions);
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
      const data =
        options.mode === "text"
          ? await addTextWatermark(file.data, options, (p) => setProgress(p))
          : await addImageWatermark(file.data, options, (p) => setProgress(p));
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
              <Stamp className="h-6 w-6 text-red-500" />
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
              <WatermarkPreview pageId={currentPage.id} options={options} />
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
              <WatermarkOptionsPanel options={options} onChange={setOptions} />
              <Button className="w-full" onClick={() => setExportOpen(true)}>
                {t("applyButton")}
              </Button>
            </CardContent>
          </Card>
        }
      />
      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        defaultFilename={`${getBaseName(file.name)}_watermarked.pdf`}
        onExport={handleExport}
      />
    </>
  );
}
