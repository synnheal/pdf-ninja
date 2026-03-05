"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { WatermarkOptions } from "@/types/pdf";

interface WatermarkPresetsProps {
  onApplyPreset: (partial: Partial<WatermarkOptions>) => void;
}

const presets = [
  {
    key: "confidential" as const,
    text: "CONFIDENTIAL",
    color: "#ef4444",
  },
  {
    key: "draft" as const,
    text: "DRAFT",
    color: "#6b7280",
  },
  {
    key: "copy" as const,
    text: "COPY",
    color: "#3b82f6",
  },
];

export function WatermarkPresets({ onApplyPreset }: WatermarkPresetsProps) {
  const t = useTranslations("tools.watermark");

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium">{t("presets")}</span>
      <div className="flex gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.key}
            variant="outline"
            size="sm"
            onClick={() =>
              onApplyPreset({
                mode: "text",
                text: preset.text,
                color: preset.color,
                angle: 45,
                position: "tile",
                opacity: 0.15,
                fontSize: 48,
              })
            }
          >
            <span
              className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: preset.color }}
            />
            {t(`preset.${preset.key}`)}
          </Button>
        ))}
      </div>
    </div>
  );
}
