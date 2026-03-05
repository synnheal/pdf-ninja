"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { usePdfDocument } from "@/hooks/usePdfDocument";
import { usePdfStore } from "@/stores/pdf-store";
import { FileDropZone } from "@/components/drop-zone/FileDropZone";
import { Card, CardContent } from "@/components/ui/card";
import {
  Combine,
  Scissors,
  ArrowUpDown,
  Hash,
  Stamp,
  ShieldCheck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";

const tools = [
  { id: "merge", icon: Combine, color: "text-blue-500" },
  { id: "split", icon: Scissors, color: "text-green-500" },
  { id: "reorder", icon: ArrowUpDown, color: "text-orange-500" },
  { id: "numbering", icon: Hash, color: "text-purple-500" },
  { id: "watermark", icon: Stamp, color: "text-red-500" },
] as const;

export default function HomePage() {
  const t = useTranslations();
  const router = useRouter();
  const { loadFiles } = usePdfDocument();
  const files = usePdfStore((s) => s.files);

  const handleFiles = async (droppedFiles: File[]) => {
    const loaded = await loadFiles(droppedFiles);
    if (loaded === 0) return;

    const totalFiles = files.length + loaded;
    if (totalFiles > 1) {
      router.push("/merge");
    }
    // If 1 file, stay on page to show tool picker
  };

  const hasFiles = files.length > 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold tracking-tight mb-3">
          {t("home.hero")}
        </h1>
        <p className="text-lg text-muted-foreground mb-2">
          {t("home.subtitle")}
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4" />
          <span>{t("app.description")}</span>
        </div>
      </div>

      <FileDropZone onFiles={handleFiles} className="mb-10" />

      {hasFiles && files.length === 1 && (
        <p className="text-center text-muted-foreground mb-6">
          {t("home.toolPicker")}
        </p>
      )}

      {hasFiles && files.length > 1 && (
        <p className="text-center text-primary font-medium mb-6">
          {t("home.mergeHint", { count: files.length })}
        </p>
      )}

      <div className="text-center text-sm text-muted-foreground mb-4">
        {t("home.or")}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link key={tool.id} href={`/${tool.id}` as "/merge" | "/split" | "/reorder" | "/numbering" | "/watermark"}>
              <Card className="group cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <Icon
                    className={`h-8 w-8 ${tool.color} transition-transform group-hover:scale-110`}
                  />
                  <span className="text-sm font-medium">
                    {t(`tools.${tool.id}.title`)}
                  </span>
                  <span className="text-xs text-muted-foreground text-center">
                    {t(`tools.${tool.id}.description`)}
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
