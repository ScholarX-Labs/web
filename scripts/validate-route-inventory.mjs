import { readdirSync } from "node:fs";
import path from "node:path";
import routeInventoryModule from "../src/lib/i18n/route-inventory.ts";

const { ROUTE_INVENTORY } = routeInventoryModule;

function getPageFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolutePath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      return getPageFiles(absolutePath);
    }

    return entry.isFile() && entry.name === "page.tsx" ? [absolutePath] : [];
  });
}

function normalizeAppRoute(file) {
  const relativePath = path.relative(
    path.join(process.cwd(), "src", "app"),
    file,
  );

  const withoutPage = relativePath
    .replace(/\\page\.tsx$/, "")
    .replace(/\/page\.tsx$/, "")
    .replace(/^page\.tsx$/, "");
  const unixPath = withoutPage.replaceAll("\\", "/");

  if (!unixPath) {
    return "/";
  }

  return `/${unixPath.replace(/\(platform\)\//g, "").replace(/\/page$/, "")}`;
}

function toMatcher(pathname) {
  return pathname.replace(/\[[^\]]+\]/g, "*");
}

function isCovered(routePath, entry) {
  const candidate = toMatcher(routePath);
  const english = toMatcher(entry.englishPath);

  if (entry.status === "localized" || entry.status === "english_only") {
    return candidate === english;
  }

  return (
    (entry.status === "admin_only" && candidate.startsWith("/admin")) ||
    (entry.status === "api_only" &&
      (candidate.startsWith("/api") || candidate.startsWith("/ingest"))) ||
    (entry.status === "diagnostic_only" && candidate.startsWith("/sentry-test"))
  );
}

const pageFiles = getPageFiles(path.join(process.cwd(), "src", "app")).filter(
  (file) => !file.includes(`${path.sep}[locale]${path.sep}`),
);

const uncovered = pageFiles
  .map(normalizeAppRoute)
  .filter(
    (routePath) => !ROUTE_INVENTORY.some((entry) => isCovered(routePath, entry)),
  );

const invalidArabicEntries = ROUTE_INVENTORY.filter(
  (entry) =>
    entry.status === "localized" &&
    (!entry.arabicPath || !entry.arabicPath.startsWith("/ar")),
);

const invalidExcludedEntries = ROUTE_INVENTORY.filter(
  (entry) =>
    ["admin_only", "api_only", "diagnostic_only"].includes(entry.status) &&
    entry.arabicPath,
);

if (
  uncovered.length > 0 ||
  invalidArabicEntries.length > 0 ||
  invalidExcludedEntries.length > 0
) {
  if (uncovered.length > 0) {
    console.error(`[FAIL] Unclassified routes: ${uncovered.join(", ")}`);
  }

  if (invalidArabicEntries.length > 0) {
    console.error(
      `[FAIL] Localized routes missing Arabic paths: ${invalidArabicEntries
        .map((entry) => entry.routeId)
        .join(", ")}`,
    );
  }

  if (invalidExcludedEntries.length > 0) {
    console.error(
      `[FAIL] Excluded routes must not define Arabic paths: ${invalidExcludedEntries
        .map((entry) => entry.routeId)
        .join(", ")}`,
    );
  }

  process.exit(1);
}

console.log("Route inventory validation passed.");
