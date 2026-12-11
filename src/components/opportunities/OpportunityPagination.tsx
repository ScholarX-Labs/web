"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function generatePagination(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages] as const;
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "...",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ] as const;
  }

  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ] as const;
}

export function OpportunityPagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  const t = useTranslations("opportunities.results");

  if (totalPages <= 1) return null;

  const pagesInfo = generatePagination(page, totalPages);

  return (
    <nav
      aria-label={t("paginationLabel")}
      className="mt-10 flex flex-wrap items-center justify-center gap-2 pb-10 sm:gap-2.5"
    >
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label={t("previousPage")}
        className="size-11 shrink-0 rounded-xl border-border hover:border-[var(--color-hero-blue)]/40 hover:bg-[var(--color-hero-blue)]/5 hover:text-[var(--color-hero-blue-dark)]"
      >
        <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
      </Button>

      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {pagesInfo.map((p, i) =>
          p === "..." ? (
            <span
              key={`ellipsis-${i}`}
              aria-hidden="true"
              className="inline-flex size-11 items-center justify-center text-muted-foreground"
            >
              <MoreHorizontal className="size-5" />
            </span>
          ) : (
            <Button
              key={p}
              type="button"
              variant={page === p ? "default" : "outline"}
              aria-label={t("pageNumber", { page: p })}
              aria-current={page === p ? "page" : undefined}
              className={cn(
                "size-11 shrink-0 rounded-xl font-bold transition-colors",
                page === p
                  ? "bg-[var(--color-hero-blue)] text-white shadow-sm hover:bg-[var(--color-hero-blue-dark)]"
                  : "border-border hover:border-[var(--color-hero-blue)]/40 hover:bg-[var(--color-hero-blue)]/5 hover:text-[var(--color-hero-blue-dark)]",
              )}
              onClick={() => onPageChange(Number(p))}
            >
              {p}
            </Button>
          ),
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label={t("nextPage")}
        className="size-11 shrink-0 rounded-xl border-border hover:border-[var(--color-hero-blue)]/40 hover:bg-[var(--color-hero-blue)]/5 hover:text-[var(--color-hero-blue-dark)]"
      >
        <ChevronRight className="size-5 rtl:rotate-180" aria-hidden="true" />
      </Button>
    </nav>
  );
}
