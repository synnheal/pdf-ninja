"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { usePdfStore } from "@/stores/pdf-store";
import { useUiStore } from "@/stores/ui-store";
import { usePdfDocument } from "@/hooks/usePdfDocument";
import { useThumbnails } from "@/hooks/useThumbnails";
import { mergePdfs } from "@/lib/pdf/merger";
import { downloadBlob } from "@/lib/utils/file";
import { mergedName } from "@/lib/utils/naming";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { FileDropZone } from "@/components/drop-zone/FileDropZone";
import { MergeFileList } from "@/components/tools/merge/MergeFileList";
import { ExportDialog } from "@/components/export/ExportDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Combine } from "lucide-react";
import { ProgressBar } from "@/components/shared/ProgressBar";

export default function MergePage() {
  const t = useTranslations("tools.merge");
  const files = usePdfStore((s) => s.files);
  const { loadFiles } = usePdfDocument();
  const setProcessing = useUiStore((s) => s.setProcessing);
  const setProgress = useUiStore((s) => s.setProgress);
  const [exportOpen, setExportOpen] = useState(false);

  useThumbnails();

  const handleExport = async (filename: string) => {
    if (files.length < 2) return;
    setProcessing(true);
    try {
      const data = await mergePdfs(files, (p) => setProgress(p));
      downloadBlob(data, filename);
    } finally {
      setProcessing(false);
      setExportOpen(false);
    }
  };

  return (
    <WorkspaceLayout>
      <ProgressBar />
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Combine className="h-6 w-6 text-blue-500" />
            {t("title")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("description")}</p>
        </div>

        <FileDropZone onFiles={loadFiles} compact />

        {files.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t("dragToReorder")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MergeFileList />
            </CardContent>
          </Card>
        )}

        {files.length >= 2 && (
          <div className="flex justify-center">
            <Button size="lg" onClick={() => setExportOpen(true)}>
              <Combine className="mr-2 h-4 w-4" />
              {t("mergeButton")}
            </Button>
          </div>
        )}
      </div>

      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        defaultFilename={mergedName(files.map((f) => f.name))}
        onExport={handleExport}
      />
    </WorkspaceLayout>
  );
}
