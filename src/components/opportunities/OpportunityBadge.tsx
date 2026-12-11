import { DollarSign } from "lucide-react";
import { getBadgeColors, getFundingBadgeColors } from "@/lib/opportunities/colors";
import type { Funding, OpportunityType } from "@/lib/opportunities/types";
import { cn } from "@/lib/utils";

interface OpportunitySubtypeBadgeProps {
  subtype: OpportunityType;
  label: string;
  className?: string;
}

export function OpportunitySubtypeBadge({
  subtype,
  label,
  className,
}: OpportunitySubtypeBadgeProps) {
  const colors = getBadgeColors(subtype);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-wide",
        colors.bg,
        colors.text,
        colors.border,
        className,
      )}
    >
      {label}
    </span>
  );
}

interface OpportunityFundingBadgeProps {
  funding: Funding;
  label: string;
  showIcon?: boolean;
  className?: string;
}

export function OpportunityFundingBadge({
  funding,
  label,
  showIcon = false,
  className,
}: OpportunityFundingBadgeProps) {
  const colors = getFundingBadgeColors(funding);

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold",
        colors.bg,
        colors.text,
        colors.border,
        className,
      )}
    >
      {showIcon ? <DollarSign className="size-3.5 shrink-0" aria-hidden="true" /> : null}
      <span>{label}</span>
    </span>
  );
}
