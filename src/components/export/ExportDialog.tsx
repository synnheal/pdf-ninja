"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultFilename: string;
  onExport: (filename: string) => void;
  loading?: boolean;
}

export function ExportDialog({
  open,
  onOpenChange,
  defaultFilename,
  onExport,
  loading,
}: ExportDialogProps) {
  const t = useTranslations("export");
  const [filename, setFilename] = useState(defaultFilename);

  const handleExport = () => {
    const name = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
    onExport(name);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="filename">{t("filename")}</Label>
            <Input
              id="filename"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleExport()}
            />
          </div>
          <Button
            onClick={handleExport}
            disabled={loading || !filename.trim()}
            className="w-full"
          >
            <Download className="mr-2 h-4 w-4" />
            {loading ? t("downloading") : t("download")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
