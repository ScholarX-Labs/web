import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { AboutSurfaceVariant } from "../about-view-model";

const BAND_SURFACE_CLASSES: Record<AboutSurfaceVariant, string> = {
  white: "bg-white text-[#0B1F33]",
  tinted: "bg-[#EDF7FD] text-[#0B1F33]",
  navy: "bg-[#071A2B] text-white",
};

const BAND_SPACING_CLASSES = {
  compact: "py-14 lg:py-20",
  default: "py-20 lg:py-28",
} as const;

export interface AboutSectionBandProps {
  id?: string;
  ariaLabelledBy?: string;
  surface?: AboutSurfaceVariant;
  spacing?: keyof typeof BAND_SPACING_CLASSES;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
}

export function AboutSectionBand({
  id,
  ariaLabelledBy,
  surface = "white",
  spacing = "default",
  className,
  containerClassName,
  children,
}: AboutSectionBandProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "relative w-full overflow-x-clip",
        BAND_SURFACE_CLASSES[surface],
        BAND_SPACING_CLASSES[spacing],
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
          containerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

export interface AboutSectionHeaderProps {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "start" | "center";
  className?: string;
}

export function AboutSectionHeader({
  id,
  eyebrow,
  title,
  description,
  align = "start",
  className,
}: AboutSectionHeaderProps) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        isCentered
          ? "mx-auto max-w-3xl items-center text-center"
          : "max-w-3xl items-start text-start",
        className,
      )}
    >
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2596CE]">
        {eyebrow}
      </span>
      <h2
        id={id}
        className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33] sm:text-4xl"
      >
        {title}
      </h2>
      {description ? (
        <p className="text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export interface AboutFeatureCardProps {
  icon: ReactNode;
  indexLabel?: string;
  title: string;
  body: string;
  className?: string;
}

export function AboutFeatureCard({
  icon,
  indexLabel,
  title,
  body,
  className,
}: AboutFeatureCardProps) {
  return (
    <article
      className={cn(
        "sx-card-lift flex h-full flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-7 text-start shadow-[0_12px_36px_-22px_rgba(11,31,51,0.12)]",
        className,
      )}
    >
      {indexLabel ? (
        <span className="font-mono text-xs font-semibold tracking-[0.14em] text-slate-400 tabular-nums">
          {indexLabel}
        </span>
      ) : null}

      <div
        aria-hidden="true"
        className="flex size-11 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#2596CE]"
      >
        {icon}
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-display text-lg font-bold tracking-tight text-[#0B1F33] sm:text-xl">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-[#4A5D73] sm:text-[15px]">
          {body}
        </p>
      </div>
    </article>
  );
}

const STATEMENT_CARD_STYLES = {
  dark: {
    container:
      "bg-[linear-gradient(135deg,#071A2B_0%,#0E3554_55%,#145985_100%)] text-white shadow-[0_24px_56px_-22px_rgba(7,26,43,0.45)]",
    eyebrow: "text-[#F5C542]",
    body: "text-white",
  },
  light: {
    container:
      "border border-slate-200/80 bg-white text-[#0B1F33] shadow-[0_12px_36px_-22px_rgba(11,31,51,0.12)]",
    eyebrow: "text-[#2596CE]",
    body: "text-[#0B1F33]",
  },
} as const;

export interface AboutStatementCardProps {
  id?: string;
  eyebrow: string;
  body: string;
  variant?: keyof typeof STATEMENT_CARD_STYLES;
  className?: string;
}

export function AboutStatementCard({
  id,
  eyebrow,
  body,
  variant = "light",
  className,
}: AboutStatementCardProps) {
  const styles = STATEMENT_CARD_STYLES[variant];

  return (
    <article
      className={cn(
        "flex h-full flex-col justify-center gap-3.5 rounded-[1.5rem] p-8 text-start sm:p-10",
        styles.container,
        className,
      )}
    >
      <span
        className={cn(
          "text-[11px] font-bold uppercase tracking-[0.18em]",
          styles.eyebrow,
        )}
      >
        {eyebrow}
      </span>
      <p
        id={id}
        className={cn(
          "font-display text-xl font-extrabold tracking-tight leading-[1.3] sm:text-2xl",
          styles.body,
        )}
      >
        {body}
      </p>
    </article>
  );
}

export interface AboutTimelineRowProps {
  period: string;
  description: string;
  tone?: "default" | "highlight";
  isLast?: boolean;
}

export function AboutTimelineRow({
  period,
  description,
  tone = "default",
  isLast = false,
}: AboutTimelineRowProps) {
  return (
    <li className={cn("relative ps-8 sm:ps-10", !isLast && "pb-9 sm:pb-11")}>
      {!isLast ? (
        <span
          aria-hidden="true"
          className="absolute bottom-0 start-[5px] top-3 w-px bg-slate-200"
        />
      ) : null}

      <span
        aria-hidden="true"
        className={cn(
          "absolute start-0 top-1.5 size-3 rounded-full ring-4 ring-white",
          tone === "highlight"
            ? "bg-[#F5C542] shadow-[0_0_0_3px_rgba(245,197,66,0.35)]"
            : "bg-[#2596CE] shadow-[0_0_0_2px_rgba(37,150,206,0.2)]",
        )}
      />

      <div className="flex flex-col gap-1.5 text-start">
        <h3 className="font-display text-base font-extrabold tracking-tight text-[#0B1F33] sm:text-lg">
          {period}
        </h3>
        <p className="max-w-2xl text-sm leading-relaxed text-[#4A5D73] sm:text-[15px]">
          {description}
        </p>
      </div>
    </li>
  );
}
