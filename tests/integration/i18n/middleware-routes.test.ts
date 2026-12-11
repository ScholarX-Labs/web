import { describe, test, expect } from "vitest";
import {
  getLocalizedPublicEntries,
  getLocalizedRoute,
} from "@/lib/i18n/route-inventory";
import { ROUTES } from "@/lib/routes";

describe("Localized route middleware integration", () => {
  test("returns original path for default locale", () => {
    expect(getLocalizedRoute("en", ROUTES.ABOUT)).toBe("/about");
    expect(getLocalizedRoute("en", ROUTES.HOME)).toBe("/");
    expect(getLocalizedRoute("en", ROUTES.BOOTCAMP)).toBe("/bootcamp");
    expect(getLocalizedRoute("en", ROUTES.SUMMIT)).toBe("/summit");
  });

  test("returns prefixed path for arabic locale", () => {
    expect(getLocalizedRoute("ar", ROUTES.ABOUT)).toBe("/ar/about");
    expect(getLocalizedRoute("ar", ROUTES.HOME)).toBe("/ar");
    expect(getLocalizedRoute("ar", ROUTES.BOOTCAMP)).toBe("/ar/bootcamp");
    expect(getLocalizedRoute("ar", ROUTES.SUMMIT)).toBe("/ar/summit");
  });

  test("classifies /bootcamp and /summit as public localized routes", () => {
    const publicPaths = new Set(
      getLocalizedPublicEntries().map((entry) => entry.englishPath),
    );

    expect(publicPaths.has(ROUTES.BOOTCAMP)).toBe(true);
    expect(publicPaths.has(ROUTES.SUMMIT)).toBe(true);
  });
});
