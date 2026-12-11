"use client";

import { usePathname } from "next/navigation";
import {
  shouldUseV3Footer,
  type HomepageVersion,
} from "@/lib/home/homepage-versions";

export function GlobalShellExclusions({
  children,
  slot = "footer",
  activeHomepageVersion = "v2",
}: {
  children: React.ReactNode;
  slot?: "header" | "footer";
  activeHomepageVersion?: HomepageVersion;
}) {
  const pathname = usePathname();
  const isLessonPage = pathname?.includes("/lessons/");
  const isV3FooterOverride =
    slot === "footer" && shouldUseV3Footer(pathname, activeHomepageVersion);

  if (isLessonPage || isV3FooterOverride) {
    return <>{null}</>;
  }

  return <>{children}</>;
}
