import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SectionSurface = "default" | "muted" | "tinted" | "dark";
export type SectionSpacing = "compact" | "default" | "spacious";
export type SectionContainerWidth = "narrow" | "default" | "wide";

const SURFACE_CLASSES: Record<SectionSurface, string> = {
  default: "bg-background text-foreground",
  muted: "bg-muted/40 text-foreground",
  tinted:
    "bg-gradient-to-b from-[var(--color-hero-blue)]/[0.05] via-background to-background text-foreground dark:bg-none dark:bg-muted/20",
  dark: "bg-[#0a0f1e] text-white",
};

const SPACING_CLASSES: Record<SectionSpacing, string> = {
  compact: "py-12 md:py-16",
  default: "py-16 md:py-24",
  spacious: "py-20 md:py-28",
};

const CONTAINER_CLASSES: Record<SectionContainerWidth, string> = {
  narrow: "max-w-4xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
};

export interface SectionShellProps {
  id?: string;
  ariaLabelledBy?: string;
  surface?: SectionSurface;
  spacing?: SectionSpacing;
  containerWidth?: SectionContainerWidth;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
}

export function SectionShell({
  id,
  ariaLabelledBy,
  surface = "default",
  spacing = "default",
  containerWidth = "default",
  className,
  containerClassName,
  children,
}: SectionShellProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "relative w-full overflow-x-clip",
        SURFACE_CLASSES[surface],
        SPACING_CLASSES[spacing],
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full px-4 sm:px-6 lg:px-8",
          CONTAINER_CLASSES[containerWidth],
          containerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}
