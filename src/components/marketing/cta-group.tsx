"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { useCtaTracking } from "@/components/analytics/use-cta-tracking";
import { cn } from "@/lib/utils";

export interface CtaAction {
  label: string;
  href: string;
  ctaId: string;
  ctaPlacement: string;
  external?: boolean;
}

export const ctaButtonVariants = cva(
  "sx-btn group relative isolate inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2.5 rounded-full px-7 py-3 text-sm sm:text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] focus-visible:ring-offset-2",
  {
    variants: {
      intent: {
        brand:
          "bg-[linear-gradient(135deg,var(--color-hero-blue)_0%,#2563eb_52%,var(--color-hero-orange)_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_18px_38px_-14px_rgba(51,153,204,0.72),0_10px_24px_-16px_rgba(255,106,58,0.58)] ring-1 ring-inset ring-white/25 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_24px_48px_-14px_rgba(51,153,204,0.9),0_14px_30px_-16px_rgba(255,106,58,0.75)]",
        primary: "",
        secondary: "",
      },
      surface: {
        light: "",
        dark: "focus-visible:ring-offset-[#081122]",
      },
    },
    compoundVariants: [
      {
        intent: "primary",
        surface: "light",
        class:
          "bg-[var(--color-hero-heading)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-12px_rgba(26,43,73,0.45)] hover:bg-[#132038] dark:bg-[var(--color-hero-blue)] dark:text-white dark:hover:bg-[var(--color-hero-blue-dark)]",
      },
      {
        intent: "primary",
        surface: "dark",
        class:
          "bg-white text-[#0A1224] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_14px_30px_-14px_rgba(255,255,255,0.35)] hover:bg-slate-100",
      },
      {
        intent: "secondary",
        surface: "light",
        class:
          "sx-glass-pill text-[var(--color-hero-heading)] hover:border-[var(--color-hero-blue)]/45 hover:text-[var(--color-hero-blue-text)] dark:text-foreground dark:hover:text-sky-300",
      },
      {
        intent: "secondary",
        surface: "dark",
        class:
          "border border-white/25 bg-white/10 text-white backdrop-blur-md hover:border-white/40 hover:bg-white/18",
      },
    ],
    defaultVariants: {
      intent: "primary",
      surface: "light",
    },
  },
);

export type CtaButtonVariantProps = VariantProps<typeof ctaButtonVariants>;

export interface CtaLinkProps {
  action: CtaAction;
  intent?: NonNullable<CtaButtonVariantProps["intent"]>;
  surface?: NonNullable<CtaButtonVariantProps["surface"]>;
  showArrow?: boolean;
  onTrack?: (action: CtaAction) => void;
  className?: string;
}

export function CtaLink({
  action,
  intent = "primary",
  surface = "light",
  showArrow = intent !== "secondary",
  onTrack,
  className,
}: CtaLinkProps) {
  const trackCta = useCtaTracking();

  const handleClick = () => {
    if (onTrack) {
      onTrack(action);
      return;
    }

    trackCta({
      ctaId: action.ctaId,
      ctaLabel: action.label,
      ctaPlacement: action.ctaPlacement,
      destination: action.href,
    });
  };

  const classes = cn(ctaButtonVariants({ intent, surface }), className);
  const content = (
    <span className="relative z-10 inline-flex items-center gap-2.5">
      <span>{action.label}</span>
      {showArrow ? (
        <ArrowRight
          className="size-4 transition-transform duration-150 ease-[var(--ease-ui)] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
          aria-hidden="true"
        />
      ) : null}
    </span>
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

  return (
    <Link href={action.href} onClick={handleClick} className={classes}>
      {content}
    </Link>
  );
}

export interface CtaGroupProps {
  primary: CtaAction;
  secondary?: CtaAction;
  align?: "start" | "center";
  inverted?: boolean;
  brandGradient?: boolean;
  className?: string;
}

export function CtaGroup({
  primary,
  secondary,
  align = "start",
  inverted = false,
  brandGradient = false,
  className,
}: CtaGroupProps) {
  const trackCta = useCtaTracking();
  const surface = inverted ? "dark" : "light";

  const handleTrack = (action: CtaAction) => {
    trackCta({
      ctaId: action.ctaId,
      ctaLabel: action.label,
      ctaPlacement: action.ctaPlacement,
      destination: action.href,
    });
  };

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 sm:gap-4",
        align === "center" ? "justify-center" : "justify-start",
        className,
      )}
    >
      <CtaLink
        action={primary}
        intent={brandGradient ? "brand" : "primary"}
        surface={surface}
        onTrack={handleTrack}
      />
      {secondary ? (
        <CtaLink
          action={secondary}
          intent="secondary"
          surface={surface}
          showArrow={false}
          onTrack={handleTrack}
        />
      ) : null}
    </div>
  );
}
