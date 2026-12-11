"use client";

import { useRef, type ReactNode } from "react";
import {
  m,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";

function RevealWord({
  word,
  progress,
  start,
  end,
  isLast,
}: {
  word: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
  isLast: boolean;
}) {
  const opacity = useTransform(progress, [start, end], [0.38, 1]);

  return (
    <m.span style={{ opacity }} className="inline">
      {word}
      {isLast ? "" : " "}
    </m.span>
  );
}

function StatementRevealAnimated({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.88", "center 0.52"],
  });

  const words = text.trim().split(/\s+/);
  const totalWords = Math.max(words.length, 1);

  return (
    <div ref={containerRef} className="relative">
      <blockquote className={className}>
        &ldquo;
        {words.map((word, idx) => {
          const start = (idx / totalWords) * 0.72;
          const end = Math.min(start + 0.28, 1);
          return (
            <RevealWord
              key={`${idx}-${word}`}
              word={word}
              progress={scrollYProgress}
              start={start}
              end={end}
              isLast={idx === words.length - 1}
            />
          );
        })}
        &rdquo;
      </blockquote>
    </div>
  );
}

/**
 * Dealt Moment #1 (word-highlight inspired):
 * The editorial story statement stays readable from first paint and smoothly
 * deepens word-by-word to full ink as visitors scroll through Our Story.
 */
export function StatementReveal({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <blockquote className={className}>&ldquo;{text}&rdquo;</blockquote>
    );
  }

  return <StatementRevealAnimated text={text} className={className} />;
}

function SpectrumBeamBandAnimated({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.9", "start 0.4"],
  });

  const scaleX = useTransform(scrollYProgress, [0, 1], [0.15, 1]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <m.div
        aria-hidden="true"
        style={{ scaleX }}
        className="relative z-10 h-[3px] w-full origin-start bg-gradient-to-r from-[var(--color-hero-blue)] via-[#67c4f0] to-[var(--color-hero-orange)]"
      />
      <m.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none -mt-1 h-2 w-full origin-start bg-gradient-to-r from-[var(--color-hero-blue)] via-[#67c4f0] to-[var(--color-hero-orange)] opacity-55 blur-md"
      />
      {children}
    </div>
  );
}

/**
 * Dealt Moment #2 (line-carries-colour inspired):
 * A crisp ScholarX Blue-to-Orange spectrum beam sweeps across the top edge
 * of the dark Summit band as the section enters the viewport.
 */
export function SpectrumBeamBand({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div className={cn("relative", className)}>
        <div
          aria-hidden="true"
          className="relative z-10 h-[3px] w-full bg-gradient-to-r from-[var(--color-hero-blue)] via-[#67c4f0] to-[var(--color-hero-orange)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none -mt-1 h-2 w-full bg-gradient-to-r from-[var(--color-hero-blue)] via-[#67c4f0] to-[var(--color-hero-orange)] opacity-55 blur-md"
        />
        {children}
      </div>
    );
  }

  return (
    <SpectrumBeamBandAnimated className={className}>
      {children}
    </SpectrumBeamBandAnimated>
  );
}
