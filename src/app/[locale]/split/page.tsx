"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { usePdfStore } from "@/stores/pdf-store";
import { useUiStore } from "@/stores/ui-store";
import { usePdfDocument } from "@/hooks/usePdfDocument";
import { useThumbnails } from "@/hooks/useThumbnails";
import { splitPdf } from "@/lib/pdf/splitter";
import { downloadBlob } from "@/lib/utils/file";
import { downloadAsZip } from "@/lib/utils/zip";
import { getBaseName } from "@/lib/utils/naming";
import {
  parseRangeString,
  parseRanges,
  validateRangeString,
} from "@/lib/utils/range-parser";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { FileDropZone } from "@/components/drop-zone/FileDropZone";
import { SplitOptions } from "@/components/tools/split/SplitOptions";
import { SplitPreview } from "@/components/tools/split/SplitPreview";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Scissors } from "lucide-react";
import type { SplitMode, SplitOptions as SplitOpts } from "@/types/pdf";

export default function SplitPage() {
  const t = useTranslations("tools.split");
  const files = usePdfStore((s) => s.files);
  const pages = usePdfStore((s) => s.pages);
  const { loadFiles } = usePdfDocument();
  const setProcessing = useUiStore((s) => s.setProcessing);
  const setProgress = useUiStore((s) => s.setProgress);

  const [mode, setMode] = useState<SplitMode>("ranges");
  const [rangeInput, setRangeInput] = useState("");
  const [specificInput, setSpecificInput] = useState("");
  const [everyN, setEveryN] = useState(1);

  useThumbnails();

  const file = files[0];
  const totalPages = file?.pageCount ?? 0;

  const error = useMemo(() => {
    if (!file) return null;
    if (mode === "ranges") return validateRangeString(rangeInput, totalPages);
    if (mode === "specific")
      return validateRangeString(specificInput, totalPages);
    return null;
  }, [mode, rangeInput, specificInput, totalPages, file]);

  const highlightedPages = useMemo(() => {
    if (!file) return new Set<number>();
    try {
      let pageNums: number[] = [];
      if (mode === "ranges" && rangeInput.trim()) {
        pageNums = parseRanges(rangeInput, totalPages);
      } else if (mode === "specific" && specificInput.trim()) {
        pageNums = parseRanges(specificInput, totalPages);
      } else if (mode === "every") {
        for (let i = 1; i <= totalPages; i++) pageNums.push(i);
      }
      return new Set(pageNums.map((n) => n - 1)); // convert to 0-based
    } catch {
      return new Set<number>();
    }
  }, [mode, rangeInput, specificInput, everyN, totalPages, file]);

  const handleSplit = async () => {
    if (!file || error) return;

    const baseName = getBaseName(file.name);
    const options: SplitOpts = {
      mode,
      ranges: mode === "ranges" ? parseRangeString(rangeInput) : [],
      pages:
        mode === "specific"
          ? parseRanges(specificInput, totalPages)
          : [],
      everyN,
    };

    setProcessing(true);
    try {
      const results = await splitPdf(file.data, baseName, options, (p) =>
        setProgress(p)
      );

      if (results.length === 1) {
        downloadBlob(results[0].data, results[0].name);
      } else {
        await downloadAsZip(
          results.map((r) => ({ name: r.name, data: r.data })),
          `${baseName}_split.zip`
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <WorkspaceLayout>
      <ProgressBar />
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Scissors className="h-6 w-6 text-green-500" />
            {t("title")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("description")}</p>
        </div>

        {!file ? (
          <FileDropZone onFiles={loadFiles} />
        ) : (
          <>
            <Card>
              <CardContent className="pt-6">
                <SplitOptions
                  mode={mode}
                  onModeChange={setMode}
                  rangeInput={rangeInput}
                  onRangeChange={setRangeInput}
                  specificInput={specificInput}
                  onSpecificChange={setSpecificInput}
                  everyN={everyN}
                  onEveryNChange={setEveryN}
                  error={error}
                />
              </CardContent>
            </Card>

            <SplitPreview highlightedPages={highlightedPages} />

            <div className="flex justify-center">
              <Button
                size="lg"
                onClick={handleSplit}
                disabled={!!error || highlightedPages.size === 0}
              >
                <Scissors className="mr-2 h-4 w-4" />
                {t("splitButton")}
              </Button>
            </div>
          </>
        )}
      </div>
    </WorkspaceLayout>
  );
}
