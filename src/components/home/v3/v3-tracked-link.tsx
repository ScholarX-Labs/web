"use client";

import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { useCtaTracking } from "@/components/analytics/use-cta-tracking";

export interface V3TrackedLinkProps {
  href: string;
  ctaId: string;
  ctaLabel: string;
  ctaPlacement: string;
  external?: boolean;
  className?: string;
  children: ReactNode;
}

export function V3TrackedLink({
  href,
  ctaId,
  ctaLabel,
  ctaPlacement,
  external = false,
  className,
  children,
}: V3TrackedLinkProps) {
  const trackCta = useCtaTracking();

  const handleClick = () => {
    trackCta({
      ctaId,
      ctaLabel,
      ctaPlacement,
      destination: href,
    });
  };

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
