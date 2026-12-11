"use client";

import { useState } from "react";
import { Layers, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { HomepageVersion } from "@/lib/home/homepage-versions";
import { Link } from "@/lib/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

export function HomepageVersionSwitcher({
  currentVersion,
}: {
  currentVersion: HomepageVersion;
}) {
  const t = useTranslations("home.v3.switcher");
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <aside
      aria-label={t("switchToV3")}
      className="fixed bottom-5 end-5 z-50 flex items-center gap-1.5 rounded-full border border-slate-200/85 bg-white/92 p-1.5 text-xs shadow-[0_14px_38px_-10px_rgba(11,31,51,0.28)] backdrop-blur-xl"
    >
      <span
        aria-hidden="true"
        className="ms-1.5 flex size-6 items-center justify-center rounded-full bg-[#E6F4FC] text-[#2596CE]"
      >
        <Layers className="size-3.5" />
      </span>

      <Link
        href={ROUTES.HOME}
        aria-current={currentVersion === "v2" ? "page" : undefined}
        className={cn(
          "rounded-full px-3 py-1.5 font-semibold transition-colors",
          currentVersion === "v2"
            ? "bg-[#0B1F33] text-white"
            : "text-[#4A5D73] hover:bg-slate-100 hover:text-[#0B1F33]",
        )}
      >
        {t("v2Label")}
      </Link>

      <Link
        href={ROUTES.HOME_V3}
        aria-current={currentVersion === "v3" ? "page" : undefined}
        className={cn(
          "rounded-full px-3 py-1.5 font-semibold transition-colors",
          currentVersion === "v3"
            ? "bg-[#2596CE] text-white"
            : "text-[#4A5D73] hover:bg-slate-100 hover:text-[#0B1F33]",
        )}
      >
        {t("v3Label")}
      </Link>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={t("dismiss")}
        className="inline-flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0B1F33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </aside>
  );
}
