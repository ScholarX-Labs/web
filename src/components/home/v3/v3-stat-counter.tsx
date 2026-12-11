"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import type { Locale } from "@/lib/i18n/locales";

export function V3StatCounter({
  value,
  suffix = "+",
  locale,
}: {
  value: number;
  suffix?: string;
  locale: Locale;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion || !isInView || hasAnimatedRef.current) {
      return;
    }

    hasAnimatedRef.current = true;
    const durationMs = 750;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, shouldReduceMotion, value]);

  const formatted = new Intl.NumberFormat(
    locale === "ar" ? "ar-EG" : "en-US",
  ).format(displayValue);

  return (
    <span ref={ref} dir="ltr" className="inline-block tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}
