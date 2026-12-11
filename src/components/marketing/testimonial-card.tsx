import Image from "next/image";
import { cn } from "@/lib/utils";

export interface TestimonialCardProps {
  quote: string;
  name: string;
  outcome?: string;
  avatarUrl?: string;
  className?: string;
}

export function TestimonialCard({
  quote,
  name,
  outcome,
  avatarUrl,
  className,
}: TestimonialCardProps) {
  const cleanQuote = quote.trim();
  const cleanName = name.trim();

  // Never render placeholder or incomplete testimonial cards in production.
  if (!cleanQuote || !cleanName) {
    return null;
  }

  return (
    <figure
      className={cn(
        "flex h-full flex-col justify-between gap-6 rounded-2xl border border-border/60 bg-card p-6 text-start shadow-sm",
        className,
      )}
    >
      <blockquote className="text-base leading-relaxed text-foreground">
        &ldquo;{cleanQuote}&rdquo;
      </blockquote>

      <figcaption className="flex items-center gap-3 border-t border-border/50 pt-4">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={cleanName}
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-hero-blue)]/12 text-sm font-bold text-[var(--color-hero-blue)]"
          >
            {cleanName.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {cleanName}
          </p>
          {outcome ? (
            <p className="truncate text-xs text-muted-foreground">{outcome}</p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
