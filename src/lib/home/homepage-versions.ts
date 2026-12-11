export const HOMEPAGE_VERSIONS = ["v2", "v3"] as const;

export type HomepageVersion = (typeof HOMEPAGE_VERSIONS)[number];

/**
 * Single source of truth for the default live homepage version when no
 * environment override is set. Flip to "v3" (or set HOMEPAGE_VERSION="v3")
 * to promote Homepage 3.0 to "/".
 */
export const DEFAULT_HOMEPAGE_VERSION: HomepageVersion = "v2";

export interface HomepageVersionMetadata {
  id: HomepageVersion;
  label: string;
  shortLabel: string;
  description: string;
  previewPath: string;
  usesCustomShell: boolean;
}

export const HOMEPAGE_VERSION_REGISTRY: Record<
  HomepageVersion,
  HomepageVersionMetadata
> = {
  v2: {
    id: "v2",
    label: "Current (v2)",
    shortLabel: "v2",
    description: "Existing production homepage",
    previewPath: "/",
    usesCustomShell: false,
  },
  v3: {
    id: "v3",
    label: "Version 3.0",
    shortLabel: "v3",
    description: "New editorial ocean-blue landing page",
    previewPath: "/v3",
    usesCustomShell: true,
  },
};

export function isHomepageVersion(value: unknown): value is HomepageVersion {
  return (
    typeof value === "string" &&
    (HOMEPAGE_VERSIONS as readonly string[]).includes(value)
  );
}

export function resolveHomepageVersion(raw?: string | null): HomepageVersion {
  if (typeof raw !== "string") {
    return DEFAULT_HOMEPAGE_VERSION;
  }

  const normalized = raw.trim().toLowerCase();
  return isHomepageVersion(normalized) ? normalized : DEFAULT_HOMEPAGE_VERSION;
}

export function getActiveHomepageVersion(
  envInput: Record<string, string | undefined> = process.env,
): HomepageVersion {
  const raw =
    envInput.HOMEPAGE_VERSION ?? envInput.NEXT_PUBLIC_HOMEPAGE_VERSION;
  return resolveHomepageVersion(raw);
}

function normalizeRoutePath(pathname: string | null | undefined): string {
  if (!pathname) return "/";

  const withoutLocale = pathname.replace(/^\/(?:en|ar)(?=\/|$)/i, "");
  const collapsed = (withoutLocale || "/").replace(/\/+/g, "/");
  if (collapsed === "/") return "/";
  return collapsed.replace(/\/+$/, "") || "/";
}

export function shouldUseV3Shell(
  pathname: string | null | undefined,
  activeVersion: HomepageVersion,
): boolean {
  const normalized = normalizeRoutePath(pathname);
  if (normalized === "/v3") {
    return true;
  }

  return normalized === "/" && activeVersion === "v3";
}

export function shouldUseV3Footer(
  pathname: string | null | undefined,
  activeVersion: HomepageVersion,
): boolean {
  if (shouldUseV3Shell(pathname, activeVersion)) {
    return true;
  }

  return normalizeRoutePath(pathname) === "/about";
}
