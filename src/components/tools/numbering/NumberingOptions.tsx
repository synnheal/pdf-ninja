"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { NumberingOptions as NumOpts, NumberPosition } from "@/types/pdf";

interface NumberingOptionsProps {
  options: NumOpts;
  onChange: (options: NumOpts) => void;
}

const positions: NumberPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const positionLabels: Record<NumberPosition, string> = {
  "top-left": "TL",
  "top-center": "TC",
  "top-right": "TR",
  "bottom-left": "BL",
  "bottom-center": "BC",
  "bottom-right": "BR",
};

export function NumberingOptionsPanel({
  options,
  onChange,
}: NumberingOptionsProps) {
  const t = useTranslations("tools.numbering");

  const update = (partial: Partial<NumOpts>) =>
    onChange({ ...options, ...partial });

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>{t("position")}</Label>
        <div className="grid grid-cols-3 gap-1.5">
          {positions.map((pos) => (
            <button
              key={pos}
              onClick={() => update({ position: pos })}
              className={cn(
                "rounded-md border p-2 text-xs font-medium transition-colors",
                options.position === pos
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-accent"
              )}
            >
              {positionLabels[pos]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>{t("format")}</Label>
        <Input
          value={options.format}
          onChange={(e) => update({ format: e.target.value })}
          placeholder="Page {n} / {total}"
        />
        <p className="text-xs text-muted-foreground">{t("formatHelp")}</p>
      </div>

      <div className="space-y-2">
        <Label>{t("startNumber")}</Label>
        <Input
          type="number"
          min={1}
          value={options.startNumber}
          onChange={(e) =>
            update({ startNumber: Math.max(1, parseInt(e.target.value) || 1) })
          }
          className="w-24"
        />
      </div>

      <div className="space-y-2">
        <Label>
          {t("fontSize")}: {options.fontSize}px
        </Label>
        <Slider
          min={8}
          max={48}
          step={1}
          value={[options.fontSize]}
          onValueChange={([v]) => update({ fontSize: v })}
        />
      </div>

      <div className="space-y-2">
        <Label>
          {t("opacity")}: {Math.round(options.opacity * 100)}%
        </Label>
        <Slider
          min={0.1}
          max={1}
          step={0.05}
          value={[options.opacity]}
          onValueChange={([v]) => update({ opacity: v })}
        />
      </div>
    </div>
  );
}
