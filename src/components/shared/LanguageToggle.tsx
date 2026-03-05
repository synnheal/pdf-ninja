"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";

export function LanguageToggle() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLocale = () => {
    const next = locale === "en" ? "fr" : "en";
    router.replace(pathname, { locale: next });
  };

  return (
    <Button variant="ghost" size="icon" onClick={toggleLocale} title={locale === "en" ? "Français" : "English"}>
      <Languages className="h-4 w-4" />
      <span className="sr-only">{locale === "en" ? "Français" : "English"}</span>
    </Button>
  );
}
