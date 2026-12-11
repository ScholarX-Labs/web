"use client";

import { useState } from "react";
import { ArrowRight, Bot, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  DiscoverChipKey,
  DiscoverChipLink,
} from "@/lib/home/home-view-model";
import { Link } from "@/lib/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useCtaTracking } from "@/components/analytics/use-cta-tracking";

type FilterTab = "all" | DiscoverChipKey;

const PREVIEW_ROWS: ReadonlyArray<{
  key: "erasmus" | "chevening" | "fulbright" | "ugrad";
  category: DiscoverChipKey;
  href: string;
}> = [
  {
    key: "erasmus",
    category: "erasmus",
    href: `${ROUTES.OPPORTUNITIES}?q=Erasmus`,
  },
  {
    key: "chevening",
    category: "scholarships",
    href: `${ROUTES.OPPORTUNITIES}?q=Chevening`,
  },
  {
    key: "fulbright",
    category: "fellowships",
    href: `${ROUTES.OPPORTUNITIES}?q=Fulbright`,
  },
  {
    key: "ugrad",
    category: "exchanges",
    href: `${ROUTES.OPPORTUNITIES}?q=exchange`,
  },
];

export function V3DiscoverPreviews({
  chips,
}: {
  chips: readonly DiscoverChipLink[];
}) {
  const tDiscover = useTranslations("home.discover");
  const tV3 = useTranslations("home.v3.discover");
  const trackCta = useCtaTracking();
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const visibleRows =
    activeTab === "all"
      ? PREVIEW_ROWS.slice(0, 3)
      : PREVIEW_ROWS.filter((row) => row.category === activeTab);

  const activeChipHref =
    activeTab === "all"
      ? ROUTES.OPPORTUNITIES
      : (chips.find((c) => c.key === activeTab)?.href ?? ROUTES.OPPORTUNITIES);

  return (
    <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-2">
      {/* Left Card: ScholarX Opportunities Interactive Preview */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-slate-200/80 bg-white p-6 text-start shadow-[0_16px_44px_-24px_rgba(11,31,51,0.12)] sm:p-8">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33]">
              {tDiscover("cards.database.title")}
            </h3>
            <p className="text-sm leading-relaxed text-[#4A5D73] sm:text-[15px]">
              {tDiscover("cards.database.body")}
            </p>
          </div>

          {/* Browser Window UI */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/85 bg-[#F8FBFE]">
            <div className="flex items-center gap-2 border-b border-slate-200/75 bg-white px-4 py-2.5">
              <span className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2 rounded-full bg-slate-300" />
                <span className="size-2 rounded-full bg-slate-200" />
                <span className="size-2 rounded-full bg-slate-200" />
              </span>
              <span className="ms-2 truncate rounded-full bg-slate-100 px-3 py-0.5 font-mono text-[11px] text-slate-500">
                {tV3("windowUrl")}
              </span>
            </div>

            <div className="p-4">
              {/* Interactive Filter Pills */}
              <div
                role="tablist"
                aria-label={tDiscover("cards.database.title")}
                className="flex flex-wrap gap-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "all"}
                  onClick={() => setActiveTab("all")}
                  className={cn(
                    "min-h-8 rounded-full px-3 text-xs font-semibold transition-colors",
                    activeTab === "all"
                      ? "bg-[#2596CE] text-white shadow-xs"
                      : "border border-slate-200 bg-white text-[#4A5D73] hover:border-[#2596CE]/40 hover:text-[#0B1F33]",
                  )}
                >
                  {tV3("allTab")}
                </button>
                {chips.map((chip) => {
                  const selected = activeTab === chip.key;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(chip.key)}
                      className={cn(
                        "min-h-8 rounded-full px-3 text-xs font-semibold transition-colors",
                        selected
                          ? "bg-[#2596CE] text-white shadow-xs"
                          : "border border-slate-200 bg-white text-[#4A5D73] hover:border-[#2596CE]/40 hover:text-[#0B1F33]",
                      )}
                    >
                      {tDiscover(`filterChipLabels.${chip.key}`)}
                    </button>
                  );
                })}
              </div>

              {/* Filtered Opportunity Rows */}
              <ul className="mt-4 divide-y divide-slate-200/70 rounded-xl border border-slate-200/80 bg-white">
                {visibleRows.map((row) => (
                  <li key={row.key}>
                    <Link
                      href={row.href}
                      className="group flex items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-[#F3FAFE]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full bg-[#2596CE]"
                        />
                        <div className="min-w-0">
                          <span className="block truncate text-xs font-bold text-[#0B1F33] group-hover:text-[#1D7FB2] sm:text-[13px]">
                            {tV3(`previewItems.${row.key}.title`)}
                          </span>
                          <span className="block truncate text-[11px] text-[#4A5D73]">
                            {tV3(`previewItems.${row.key}.meta`)}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#E6F4FC] px-2.5 py-1 text-[11px] font-semibold text-[#1A73A4]">
                        {tV3(`previewItems.${row.key}.badge`)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div>
          <Link
            href={activeChipHref}
            onClick={() =>
              trackCta({
                ctaId: "v3_discover_opportunities",
                ctaLabel: tDiscover("cards.database.cta"),
                ctaPlacement: "v3_discover",
                destination: activeChipHref,
              })
            }
            className="sx-btn group inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2596CE] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(37,150,206,0.75)] hover:bg-[#1D7FB2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
          >
            <span>{tDiscover("cards.database.cta")}</span>
            <ArrowRight
              className="size-4 transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>

      {/* Right Card: ScholarX AI Search Interactive Preview */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-slate-200/80 bg-white p-6 text-start shadow-[0_16px_44px_-24px_rgba(11,31,51,0.12)] sm:p-8">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33]">
              {tDiscover("cards.aiSearch.title")}
            </h3>
            <p className="text-sm leading-relaxed text-[#4A5D73] sm:text-[15px]">
              {tDiscover("cards.aiSearch.body")}
            </p>
          </div>

          {/* AI Chat UI Preview */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/85 bg-[#F8FBFE]">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/75 bg-white px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2 rounded-full bg-slate-300" />
                  <span className="size-2 rounded-full bg-slate-200" />
                  <span className="size-2 rounded-full bg-slate-200" />
                </span>
                <span className="ms-2 flex items-center gap-1.5 text-xs font-semibold text-[#0B1F33]">
                  <Bot
                    className="size-3.5 text-[#2596CE]"
                    aria-hidden="true"
                  />
                  {tV3("aiWindowTitle")}
                </span>
              </div>
              <Sparkles
                className="size-3.5 text-[#2596CE]"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-col gap-3.5 p-4">
              {/* Prompt Bubble */}
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-ee-sm bg-[#2596CE] px-4 py-2.5 text-xs font-medium leading-relaxed text-white shadow-sm sm:text-[13px]">
                  {tDiscover("cards.aiSearch.promptSample")}
                </div>
              </div>

              {/* AI Result Card */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
                <p className="text-[11px] font-semibold text-[#4A5D73]">
                  {tV3("aiReplyHeader")}
                </p>
                <div className="mt-2.5 flex flex-col gap-2">
                  {(["pharmacy", "daad"] as const).map((matchKey) => (
                    <Link
                      key={matchKey}
                      href={ROUTES.AI_SEARCH}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200/75 bg-[#FBFDFF] px-3 py-2.5 transition-colors hover:border-[#2596CE]/45 hover:bg-[#F3FAFE]"
                    >
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold text-[#0B1F33] group-hover:text-[#1D7FB2]">
                          {tV3(`aiMatches.${matchKey}.title`)}
                        </span>
                        <span className="block truncate text-[11px] text-[#4A5D73]">
                          {tV3(`aiMatches.${matchKey}.meta`)}
                        </span>
                      </div>
                      <ArrowRight
                        className="size-3.5 shrink-0 text-[#2596CE] rtl:rotate-180"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <Link
            href={ROUTES.AI_SEARCH}
            onClick={() =>
              trackCta({
                ctaId: "v3_discover_ai_search",
                ctaLabel: tDiscover("cards.aiSearch.cta"),
                ctaPlacement: "v3_discover",
                destination: ROUTES.AI_SEARCH,
              })
            }
            className="sx-btn group inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#2596CE] shadow-xs hover:border-[#2596CE]/45 hover:bg-[#F3FAFE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            <span>{tDiscover("cards.aiSearch.cta")}</span>
            <ArrowRight
              className="size-4 transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
