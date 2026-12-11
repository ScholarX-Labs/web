"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type Option = { displayName: string; value: string };

export default function SimpleDropdown({
  label,
  selectedLabel,
  options,
  selected,
  onChange,
  disabled = false,
  compact = false,
}: {
  label: string;
  selectedLabel?: string;
  options: Option[];
  selected: string[];
  onChange: (value: string, checked: boolean) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const hasSelection = selected.length > 0;

  return (
    <Popover open={disabled ? false : open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-label={selectedLabel ?? label}
          className={cn(
            "group flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 text-start text-sm font-medium transition-[border-color,box-shadow,background-color,height] duration-200",
            compact ? "min-h-10 py-1.5" : "min-h-11 py-2",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]",
            hasSelection
              ? "border-[var(--color-hero-blue)]/45 bg-[var(--color-hero-blue)]/10 text-foreground shadow-2xs"
              : "border-border/70 bg-background/70 text-foreground hover:border-[var(--color-hero-blue)]/40 hover:bg-card",
            open &&
              "border-[var(--color-hero-blue)] bg-card ring-2 ring-[var(--color-hero-blue)]/20",
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate">{label}</span>
            {hasSelection ? (
              <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-hero-blue)] px-1.5 text-[11px] font-bold text-white tabular-nums">
                {selected.length}
              </span>
            ) : null}
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-muted-foreground transition-transform duration-200 group-hover:text-foreground",
              open && "rotate-180 text-[var(--color-hero-blue)]",
            )}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-[var(--radix-popover-trigger-width)] min-w-[220px] rounded-2xl border border-border/80 bg-card/95 p-2 shadow-2xl backdrop-blur-2xl"
      >
        <div
          role="group"
          aria-label={label}
          className="custom-scrollbar max-h-64 space-y-1 overflow-y-auto"
        >
          {options.map((opt) => {
            const isSelected = selected.includes(opt.value);
            return (
              <label
                key={opt.value}
                className={cn(
                  "flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
                  isSelected
                    ? "bg-[var(--color-hero-blue)]/10 font-semibold text-[var(--color-hero-blue-dark)] dark:text-sky-300"
                    : "text-foreground/85 hover:bg-muted/70",
                )}
              >
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={(checked) =>
                    onChange(opt.value, checked === true)
                  }
                />
                <span className="truncate">{opt.displayName}</span>
              </label>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
