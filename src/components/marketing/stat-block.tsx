"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface StatBlockProps {
  value: number;
  suffix?: string;
  label: string;
  icon?: ReactNode;
  accent?: "blue" | "orange";
  delayMs?: number;
  animateOnView?: boolean;
  variant?: "card" | "open";
  className?: string;
}

const ANIMATION_DURATION_MS = 750;
const ROLL_START_RATIO = 0.72;

export function StatBlock({
  value,
  suffix = "",
  label,
  icon,
  accent = "blue",
  delayMs = 0,
  animateOnView = true,
  variant = "card",
  className,
}: StatBlockProps) {
  const locale = useLocale();
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  // Always initialize with the final value so SSR HTML and screen readers
  // contain the real metric immediately.
  const [displayValue, setDisplayValue] = useState<number>(value);
  const hasAnimatedRef = useRef(false);

  const formatter = useMemo(
    () => new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US"),
    [locale],
  );

  useEffect(() => {
    if (!animateOnView || shouldReduceMotion || hasAnimatedRef.current) {
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    let frameId = 0;
    let timeoutId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        if (!isVisible || hasAnimatedRef.current) return;

        hasAnimatedRef.current = true;
        observer.disconnect();

        const startValue = Math.round(value * ROLL_START_RATIO);

        timeoutId = window.setTimeout(() => {
          const startTime = performance.now();
          const step = (now: number) => {
            const progress = Math.min(
              (now - startTime) / ANIMATION_DURATION_MS,
              1,
            );
            const eased = 1 - Math.pow(1 - progress, 3);
            const nextValue =
              progress >= 1
                ? value
                : Math.round(startValue + (value - startValue) * eased);
            setDisplayValue(nextValue);

            if (progress < 1) {
              frameId = requestAnimationFrame(step);
            }
          };

          frameId = requestAnimationFrame(step);
        }, delayMs);
      },
      { threshold: 0.3 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeoutId);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [animateOnView, delayMs, shouldReduceMotion, value]);

  const formattedFinal = `${formatter.format(value)}${suffix}`;
  const formattedDisplay = `${formatter.format(displayValue)}${suffix}`;

  const valueColorClass =
    accent === "orange"
      ? "text-[var(--color-hero-orange-text)] dark:text-[#ff8b66]"
      : variant === "card"
        ? icon
          ? "text-[var(--color-hero-heading)] dark:text-white"
          : "text-[var(--color-hero-blue-text)] dark:text-sky-300"
        : "text-[var(--color-hero-heading)] dark:text-white";

  return (
    <div
      ref={containerRef}
      className={cn(
        variant === "card"
          ? "sx-glass-surface relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-3xl p-6 text-start sm:p-7"
          : "flex flex-col gap-2 border-s-2 border-[var(--color-hero-blue)]/35 ps-5 py-2 text-start",
        className,
      )}
    >
      {variant === "card" && icon ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-[2px]",
            accent === "orange"
              ? "bg-gradient-to-r from-transparent via-[var(--color-hero-orange)]/70 to-transparent"
              : "bg-gradient-to-r from-transparent via-[var(--color-hero-blue)]/70 to-transparent",
          )}
        />
      ) : null}

      {icon ? (
        <div
          aria-hidden="true"
          className={cn(
            "flex size-12 items-center justify-center rounded-2xl ring-1",
            accent === "orange"
              ? "bg-[var(--color-hero-orange)]/12 text-[var(--color-hero-orange-text)] ring-[var(--color-hero-orange)]/25 dark:bg-orange-400/12 dark:text-[#ff8b66] dark:ring-orange-400/25"
              : "bg-[var(--color-hero-blue)]/12 text-[var(--color-hero-blue-text)] ring-[var(--color-hero-blue)]/25 dark:bg-sky-400/12 dark:text-sky-300 dark:ring-sky-400/25",
          )}
        >
          {icon}
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <p
          aria-label={formattedFinal}
          className={cn(
            "font-extrabold tracking-tight tabular-nums",
            variant === "card"
              ? "text-3xl sm:text-4xl"
              : "text-4xl sm:text-5xl",
            valueColorClass,
          )}
        >
          <span aria-hidden="true">{formattedDisplay}</span>
        </p>
        <p className="text-sm sm:text-base leading-snug text-muted-foreground">
          {label}
        </p>
      </div>
    </div>
  );
}
