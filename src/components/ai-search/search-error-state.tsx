"use client";

import { AlertTriangle, Clock, Pencil, RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { AiSearchApiError } from "@/lib/api/ai-search.service";

interface SearchErrorStateProps {
  error: unknown;
  onRetry: () => void;
  onEditSearch: () => void;
}

export function SearchErrorState({
  error,
  onRetry,
  onEditSearch,
}: SearchErrorStateProps) {
  const t = useTranslations("aiSearch");
  const apiError = error instanceof AiSearchApiError ? error : null;

  let title = t("error.genericTitle");
  let body = t("error.genericBody");
  let Icon = AlertTriangle;
  let canRetry = true;

  if (apiError?.code === "VALIDATION") {
    title = t("error.validationTitle");
    body = t("error.validationBody");
    canRetry = false;
  } else if (apiError?.code === "RATE_LIMIT") {
    title = t("error.rateLimitTitle");
    body = apiError.retryAfterSeconds
      ? t("error.rateLimitBody", { seconds: apiError.retryAfterSeconds })
      : t("error.rateLimitBodyFallback");
    Icon = Clock;
  }

  return (
    <section
      role="alert"
      className="mx-auto my-12 max-w-xl px-4 text-center sm:px-6"
    >
      <div className="flex flex-col items-center rounded-2xl border border-destructive/25 bg-card p-8 shadow-xs">
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Icon className="size-6" aria-hidden="true" />
        </div>
        <h2 className="mb-2 text-xl font-bold text-foreground">{title}</h2>
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
          {body}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {canRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-scholar-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-scholar-blue-dark active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue focus-visible:ring-offset-2"
            >
              <RotateCw className="size-4" aria-hidden="true" />
              <span>{t("error.retry")}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onEditSearch}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-muted active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue"
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span>{t("results.editSearch")}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
