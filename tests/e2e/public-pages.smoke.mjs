/**
 * Public Pages End-to-End Smoke Suite (SCH-79 / WEB-068)
 *
 * Verifies all 7 public marketing & utility pages across both locales (EN + AR):
 *  - HTTP 200 while logged out (public access boundary intact)
 *  - Correct html[dir] attribute (ltr / rtl)
 *  - Exactly one visible <h1> per page
 *  - Zero uncaught page errors or console errors
 *  - Zero horizontal overflow at mobile (360px) and desktop (1280px)
 *
 * Usage:
 *   BASE_URL=http://localhost:3000 pnpm test:e2e:smoke
 */

import { chromium } from "playwright";

const BASE_URL = (process.env.BASE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

const PUBLIC_PATHS = [
  "/",
  "/about",
  "/opportunities",
  "/ai-search",
  "/bootcamp",
  "/summit",
  "/contact",
];

const LOCALES = [
  { code: "en", prefix: "", expectedDir: "ltr" },
  { code: "ar", prefix: "/ar", expectedDir: "rtl" },
];

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "desktop-1280", width: 1280, height: 900 },
];

async function runSmokeSuite() {
  const browser = await chromium.launch();
  const failures = [];

  try {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
      });

      for (const locale of LOCALES) {
        for (const route of PUBLIC_PATHS) {
          const path =
            route === "/"
              ? locale.prefix || "/"
              : `${locale.prefix}${route}`;
          const url = `${BASE_URL}${path}`;
          const page = await context.newPage();
          const pageErrors = [];
          const consoleErrors = [];

          page.on("pageerror", (err) => pageErrors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") {
              consoleErrors.push(msg.text());
            }
          });

          try {
            const response = await page.goto(url, {
              waitUntil: "domcontentloaded",
              timeout: 30_000,
            });
            const status = response?.status() ?? 0;

            if (status !== 200) {
              failures.push(`[${viewport.name}] ${path}: HTTP ${status}`);
            }

            const audit = await page.evaluate(() => {
              const dir = document.documentElement.getAttribute("dir");
              const h1Count = document.querySelectorAll("h1").length;
              const overflow =
                document.documentElement.scrollWidth >
                document.documentElement.clientWidth + 1;
              return { dir, h1Count, overflow };
            });

            if (audit.dir !== locale.expectedDir) {
              failures.push(
                `[${viewport.name}] ${path}: expected dir="${locale.expectedDir}", got "${audit.dir}"`,
              );
            }
            if (audit.h1Count !== 1) {
              failures.push(
                `[${viewport.name}] ${path}: expected 1 <h1>, found ${audit.h1Count}`,
              );
            }
            if (audit.overflow) {
              failures.push(
                `[${viewport.name}] ${path}: horizontal overflow detected`,
              );
            }
            if (pageErrors.length > 0) {
              failures.push(
                `[${viewport.name}] ${path}: pageerror: ${pageErrors.join("; ")}`,
              );
            }
            if (consoleErrors.length > 0) {
              failures.push(
                `[${viewport.name}] ${path}: console.error: ${consoleErrors.join("; ")}`,
              );
            }
          } catch (error) {
            failures.push(
              `[${viewport.name}] ${path}: navigation error: ${
                error instanceof Error ? error.message : String(error)
              }`,
            );
          } finally {
            await page.close();
          }
        }
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }

  if (failures.length > 0) {
    console.error("[E2E SMOKE FAILURES]");
    for (const failure of failures) {
      console.error(` - ${failure}`);
    }
    process.exit(1);
  }

  console.log(
    `[E2E SMOKE PASSED] Verified ${PUBLIC_PATHS.length * LOCALES.length * VIEWPORTS.length} route/viewport checks on ${BASE_URL}.`,
  );
}

runSmokeSuite();
