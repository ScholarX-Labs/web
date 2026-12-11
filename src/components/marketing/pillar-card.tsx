import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

export interface PillarCardCta {
  label: string;
  href: string;
  external?: boolean;
}

export interface PillarCardProps {
  icon?: ReactNode;
  title: string;
  body: string;
  cta?: PillarCardCta;
  className?: string;
}

export function PillarCard({
  icon,
  title,
  body,
  cta,
  className,
}: PillarCardProps) {
  const isInteractive = Boolean(cta);

  return (
    <article
      className={cn(
        "group flex h-full flex-col justify-between gap-5 rounded-2xl border border-border/60 bg-card p-6 text-start shadow-sm",
        isInteractive &&
          "sx-card-lift hover:border-[var(--color-hero-blue)]/35 hover:shadow-md",
        className,
      )}
    >
      <div className="flex flex-col gap-3">
        {icon ? (
          <div
            className="inline-flex size-11 items-center justify-center rounded-xl bg-[var(--color-hero-blue)]/10 text-[var(--color-hero-blue)] ring-1 ring-[var(--color-hero-blue)]/15"
            aria-hidden="true"
          >
            {icon}
          </div>
        ) : null}
        <h3 className="text-xl font-bold tracking-tight text-foreground">
          {title}
        </h3>
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
          {body}
        </p>
      </div>

      {cta ? (
        <div className="pt-1">
          {cta.external ? (
            <a
              href={cta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg py-2 text-sm font-semibold text-[var(--color-hero-blue-dark)] transition-colors hover:text-[var(--color-hero-heading)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]"
            >
              <span>{cta.label}</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                aria-hidden="true"
              />
            </a>
          ) : (
            <Link
              href={cta.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg py-2 text-sm font-semibold text-[var(--color-hero-blue-dark)] transition-colors hover:text-[var(--color-hero-heading)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]"
            >
              <span>{cta.label}</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      ) : null}
    </article>
  );
}
