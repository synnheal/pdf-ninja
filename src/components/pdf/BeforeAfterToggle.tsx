"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface BeforeAfterToggleProps {
  before: React.ReactNode;
  after: React.ReactNode;
}

export function BeforeAfterToggle({ before, after }: BeforeAfterToggleProps) {
  const [showAfter, setShowAfter] = useState(true);
  const t = useTranslations("shared");

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Button
          variant={showAfter ? "outline" : "default"}
          size="sm"
          onClick={() => setShowAfter(false)}
        >
          {t("before")}
        </Button>
        <Button
          variant={showAfter ? "default" : "outline"}
          size="sm"
          onClick={() => setShowAfter(true)}
        >
          {t("after")}
        </Button>
      </div>
      {showAfter ? after : before}
    </div>
  );
}
