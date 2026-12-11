"use client";

import { ListVideo } from "lucide-react";
import { useUILayoutStore } from "@/store/ui-layout-store";

export function MobileCurriculumTrigger() {
  const { setDrawerOpen } = useUILayoutStore();

  return (
    <button
      type="button"
      aria-label="Open course curriculum"
      onClick={() => setDrawerOpen(true)}
      className="sx-btn inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.08] px-3 py-2 text-xs font-semibold text-slate-200 transition-colors duration-200 hover:bg-white/[0.15] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc] lg:hidden"
    >
      <ListVideo className="size-3.5" aria-hidden="true" />
      <span>Lessons</span>
    </button>
  );
}
