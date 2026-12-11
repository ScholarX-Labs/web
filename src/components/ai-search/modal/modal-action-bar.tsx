"use client";

import { Check, ExternalLink, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { SearchResult } from "@/lib/ai-search/types";
import { getSafeExternalUrl } from "@/lib/ai-search/utils";
import { useCopyToClipboard } from "@/hooks/ai-search/use-copy-to-clipboard";
import { cn } from "@/lib/utils";

interface ModalActionBarProps {
  result: SearchResult;
  onClose: () => void;
}

export function ModalActionBar({ result, onClose }: ModalActionBarProps) {
  const t = useTranslations("aiSearch.modal");
  const { copied, copy } = useCopyToClipboard(2200);
  const safeUrl = getSafeExternalUrl(result.url);

  function handleCopyLink() {
    if (!result.id || typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/opportunity/${result.id}`;
    void copy(shareUrl);
  }

  return (
    <div className="mt-auto flex flex-col gap-2.5 pt-2">
      {safeUrl && (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-scholar-blue px-5 py-2.5 text-[15px] font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-scholar-blue-dark active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue focus-visible:ring-offset-2"
        >
          <span>{t("proceedToApplication")}</span>
          <ExternalLink
            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      )}

      {result.id && (
        <button
          type="button"
          onClick={handleCopyLink}
          className={cn(
            "flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue",
            copied
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-border bg-card text-foreground hover:bg-muted/70",
          )}
        >
          {copied ? (
            <>
              <Check className="size-4" aria-hidden="true" />
              <span>{t("copied")}</span>
            </>
          ) : (
            <>
              <Share2 className="size-4 text-muted-foreground" aria-hidden="true" />
              <span>{t("copyLink")}</span>
            </>
          )}
        </button>
      )}

      <button
        type="button"
        onClick={onClose}
        className="flex min-h-10 w-full cursor-pointer items-center justify-center rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue"
      >
        {t("closeContinue")}
      </button>
    </div>
  );
}
