"use client";

import { useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SplitMode } from "@/types/pdf";

interface SplitOptionsProps {
  mode: SplitMode;
  onModeChange: (mode: SplitMode) => void;
  rangeInput: string;
  onRangeChange: (value: string) => void;
  specificInput: string;
  onSpecificChange: (value: string) => void;
  everyN: number;
  onEveryNChange: (value: number) => void;
  error: string | null;
}

export function SplitOptions({
  mode,
  onModeChange,
  rangeInput,
  onRangeChange,
  specificInput,
  onSpecificChange,
  everyN,
  onEveryNChange,
  error,
}: SplitOptionsProps) {
  const t = useTranslations("tools.split");

  return (
    <div className="space-y-4">
      <Tabs value={mode} onValueChange={(v) => onModeChange(v as SplitMode)}>
        <TabsList className="w-full">
          <TabsTrigger value="ranges" className="flex-1">
            {t("mode.ranges")}
          </TabsTrigger>
          <TabsTrigger value="specific" className="flex-1">
            {t("mode.specific")}
          </TabsTrigger>
          <TabsTrigger value="every" className="flex-1">
            {t("mode.every")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ranges" className="space-y-2">
          <Label>{t("mode.ranges")}</Label>
          <Input
            placeholder={t("rangesPlaceholder")}
            value={rangeInput}
            onChange={(e) => onRangeChange(e.target.value)}
          />
        </TabsContent>

        <TabsContent value="specific" className="space-y-2">
          <Label>{t("mode.specific")}</Label>
          <Input
            placeholder={t("specificPlaceholder")}
            value={specificInput}
            onChange={(e) => onSpecificChange(e.target.value)}
          />
        </TabsContent>

        <TabsContent value="every" className="space-y-2">
          <div className="flex items-center gap-2">
            <Label>{t("everyLabel")}</Label>
            <Input
              type="number"
              min={1}
              className="w-20"
              value={everyN}
              onChange={(e) =>
                onEveryNChange(Math.max(1, parseInt(e.target.value) || 1))
              }
            />
            <span className="text-sm text-muted-foreground">
              {t("everyPages")}
            </span>
          </div>
        </TabsContent>
      </Tabs>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
