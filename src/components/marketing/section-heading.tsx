import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "start" | "center";
  as?: "h1" | "h2" | "h3";
  inverted?: boolean;
  className?: string;
}

const HEADING_SIZE_CLASSES = {
  h1: "text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]",
  h2: "text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15]",
  h3: "text-2xl sm:text-3xl font-bold tracking-tight leading-[1.2]",
} as const;

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "start",
  as: HeadingTag = "h2",
  inverted = false,
  className,
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        isCentered ? "mx-auto max-w-3xl items-center text-center" : "max-w-3xl items-start text-start",
        className,
      )}
    >
      {eyebrow ? (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
            inverted
              ? "border border-white/15 bg-white/10 text-blue-200"
              : "border border-[var(--color-hero-blue)]/25 bg-[var(--color-hero-blue)]/10 text-[var(--color-hero-blue-text)] dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-300",
          )}
        >
          {eyebrow}
        </span>
      ) : null}

      <HeadingTag
        id={id}
        className={cn(
          HEADING_SIZE_CLASSES[HeadingTag],
          inverted ? "text-white" : "text-[var(--color-hero-heading)] dark:text-white",
        )}
      >
        {title}
      </HeadingTag>

      {description ? (
        <p
          className={cn(
            "text-base sm:text-lg leading-relaxed",
            inverted ? "text-white/75" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
