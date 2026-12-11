"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { SITE_CONTENT } from "@/config/site-content";
import { useCtaTracking } from "@/components/analytics/use-cta-tracking";
import { resolveSummitCtaAction } from "./summit-policy";
import { cn } from "@/lib/utils";

export interface SummitCtaProps {
  sourceSection: string;
  inverted?: boolean;
  className?: string;
}

export function SummitCta({
  sourceSection,
  inverted = false,
  className,
}: SummitCtaProps) {
  const t = useTranslations("summit.cta");
  const trackCta = useCtaTracking();
  const action = resolveSummitCtaAction(SITE_CONTENT.summit);
  const label = t(action.labelKey);

  const classes = cn(
    "group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm sm:text-base font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] focus-visible:ring-offset-2",
    inverted
      ? "bg-white text-[#0a0f1e] shadow-sm hover:bg-white/90"
      : "bg-[var(--color-hero-blue)] text-white shadow-sm hover:bg-[var(--color-hero-blue)]/90",
    className,
  );

  const handleClick = () => {
    trackCta({
      ctaId: "summit_cta_click",
      ctaLabel: label,
      ctaPlacement: sourceSection,
      destination: action.href,
    });
  };

  const content = (
    <>
      <span>{label}</span>
      <ArrowRight
        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
        aria-hidden="true"
      />
    </>
  );

  if (action.external) {
    return (
      <a
        href={action.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={classes}
      >
        {content}
      </a>
    );
  }

  if (action.href.startsWith("#")) {
    return (
      <a href={action.href} onClick={handleClick} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <Link href={action.href} onClick={handleClick} className={classes}>
      {content}
    </Link>
  );
}
