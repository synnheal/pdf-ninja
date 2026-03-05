"use client";

import { useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WatermarkPresets } from "./WatermarkPresets";
import { Upload } from "lucide-react";
import type { WatermarkOptions as WmOpts, WatermarkMode, WatermarkPosition } from "@/types/pdf";

interface WatermarkOptionsProps {
  options: WmOpts;
  onChange: (options: WmOpts) => void;
}

const positionOptions: WatermarkPosition[] = [
  "tile",
  "center",
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

export function WatermarkOptionsPanel({
  options,
  onChange,
}: WatermarkOptionsProps) {
  const t = useTranslations("tools.watermark");

  const update = (partial: Partial<WmOpts>) =>
    onChange({ ...options, ...partial });

  const handleImageUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/png,image/jpeg";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const data = await file.arrayBuffer();
      update({ imageData: data, imageName: file.name, mode: "image" });
    };
    input.click();
  };

  return (
    <div className="space-y-5">
      <WatermarkPresets onApplyPreset={update} />

      <Tabs
        value={options.mode}
        onValueChange={(v) => update({ mode: v as WatermarkMode })}
      >
        <TabsList className="w-full">
          <TabsTrigger value="text" className="flex-1">
            {t("mode.text")}
          </TabsTrigger>
          <TabsTrigger value="image" className="flex-1">
            {t("mode.image")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="text" className="space-y-3">
          <div className="space-y-2">
            <Label>{t("mode.text")}</Label>
            <Input
              value={options.text}
              onChange={(e) => update({ text: e.target.value })}
              placeholder={t("textPlaceholder")}
            />
          </div>

          <div className="space-y-2">
            <Label>
              {t("fontSize")}: {options.fontSize}px
            </Label>
            <Slider
              min={12}
              max={120}
              step={2}
              value={[options.fontSize]}
              onValueChange={([v]) => update({ fontSize: v })}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("color")}</Label>
            <input
              type="color"
              value={options.color}
              onChange={(e) => update({ color: e.target.value })}
              className="h-9 w-full cursor-pointer rounded-md border"
            />
          </div>
        </TabsContent>

        <TabsContent value="image" className="space-y-3">
          <Button variant="outline" className="w-full" onClick={handleImageUpload}>
            <Upload className="mr-2 h-4 w-4" />
            {options.imageName || t("uploadImage")}
          </Button>
        </TabsContent>
      </Tabs>

      <div className="space-y-2">
        <Label>
          {t("opacity")}: {Math.round(options.opacity * 100)}%
        </Label>
        <Slider
          min={0.05}
          max={1}
          step={0.05}
          value={[options.opacity]}
          onValueChange={([v]) => update({ opacity: v })}
        />
      </div>

      <div className="space-y-2">
        <Label>
          {t("angle")}: {options.angle}°
        </Label>
        <Slider
          min={-180}
          max={180}
          step={5}
          value={[options.angle]}
          onValueChange={([v]) => update({ angle: v })}
        />
      </div>

      <div className="space-y-2">
        <Label>{t("position")}</Label>
        <Select
          value={options.position}
          onValueChange={(v) => update({ position: v as WatermarkPosition })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {positionOptions.map((pos) => (
              <SelectItem key={pos} value={pos}>
                {t(`positions.${pos}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>{t("pageRange")}</Label>
        <Input
          value={options.pageRange}
          onChange={(e) => update({ pageRange: e.target.value })}
          placeholder={t("pageRangeAll")}
        />
      </div>
    </div>
  );
}
