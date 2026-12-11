"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function OpportunitiesDisclaimer({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const t = useTranslations("opportunities.disclaimer");

  return (
    <aside
      aria-label={t("title")}
      className={cn(
        "flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 text-start text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100",
        compact ? "p-3.5 text-xs" : "p-5 text-sm",
        className,
      )}
    >
      <Info
        className={cn(
          "mt-0.5 shrink-0 text-amber-600 dark:text-amber-400",
          compact ? "size-4" : "size-5",
        )}
        aria-hidden="true"
      />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">{t("title")}</p>
        <p className="leading-relaxed opacity-90">{t("body")}</p>
      </div>
    </aside>
  );
}
