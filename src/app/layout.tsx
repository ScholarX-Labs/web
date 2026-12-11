import type { Metadata } from "next";
import {
  Cairo,
  Geist_Mono,
  Inter,
  Montserrat,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { AppProviders } from "@/providers/app-providers";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";
import { isDevAuthBypassEnabled } from "@/config/dev-auth-bypass";
import Footer from "@/components/Footer";
import PremiumHeader from "@/components/PremiumHeader";
import { GlobalShellExclusions } from "@/components/global-shell-exclusions";
import { RootIntlProvider } from "@/components/root-intl-provider";
import { AnalyticsTracker } from "@/components/analytics/analytics-tracker";
import { Suspense } from "react";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_CONFIG,
  SUPPORTED_LOCALES,
} from "@/lib/i18n/locales";
import { loadMessages } from "@/lib/i18n/messages";
import { getSiteOriginUrl } from "@/lib/site-url";
import { serializeOrganizationJsonLd } from "@/lib/seo/structured-data";
import { getActiveHomepageVersion } from "@/lib/home/homepage-versions";
import NextTopLoader from "nextjs-toploader";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cairo = Cairo({
  subsets: ["arabic"],
  variable: "--font-arabic",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getSiteOriginUrl(),
  title: {
    default: "ScholarX",
    template: "%s | ScholarX",
  },
  description:
    "Discover. Prepare. Achieve. ScholarX helps students discover global opportunities, prepare stronger applications, and turn their ambition into real opportunities.",
  applicationName: "ScholarX",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    siteName: "ScholarX",
    title: "ScholarX",
    description:
      "Discover. Prepare. Achieve. ScholarX helps students discover global opportunities, prepare stronger applications, and turn their ambition into real opportunities.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScholarX",
    description:
      "Discover. Prepare. Achieve. ScholarX helps students discover global opportunities, prepare stronger applications, and turn their ambition into real opportunities.",
  },
  icons: {
    icon: [
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestedLocale = await getLocale().catch(() => DEFAULT_LOCALE);
  const locale = isLocale(requestedLocale) ? requestedLocale : DEFAULT_LOCALE;
  const localeConfig = LOCALE_CONFIG[locale];
  const activeHomepageVersion = getActiveHomepageVersion();

  // Load all locale message sets so the client-side RootIntlProvider can
  // switch between them reactively on SPA navigation (e.g. locale switcher).
  const [localeMessagesList, tCommon] = await Promise.all([
    Promise.all(
      SUPPORTED_LOCALES.map(async (l) => [l, await loadMessages(l)] as const),
    ),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const localeMessages = Object.fromEntries(localeMessagesList) as Record<
    string,
    ReturnType<typeof loadMessages> extends Promise<infer T> ? T : never
  >;
  const skipToContentLabel = tCommon("header.skipToContent");

  return (
    // suppressHydrationWarning: lang/dir are updated by RootIntlProvider's
    // useEffect on client navigation; the initial SSR value may differ from the
    // client-detected locale if the user navigates before hydration completes.
    <html
      lang={localeConfig.bcp47Tag}
      dir={localeConfig.dir}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${plusJakarta.variable} ${montserrat.variable} ${geistMono.variable} ${cairo.variable}`}
    >
      <body className="antialiased flex flex-col min-h-dvh overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeOrganizationJsonLd() }}
        />
        <NextTopLoader color="#3399cc" height={3} showSpinner={false} />
        <RootIntlProvider localeMessages={localeMessages}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[100] focus:rounded-full focus:bg-[#081122] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-hero-blue)]"
          >
            {skipToContentLabel}
          </a>
          <div vaul-drawer-wrapper="" className="min-h-dvh flex flex-col">
            <GlobalShellExclusions
              slot="header"
              activeHomepageVersion={activeHomepageVersion}
            >
              <PremiumHeader />
            </GlobalShellExclusions>
            <AppProviders>
              <TooltipProvider>
                <Suspense fallback={null}>
                  <AnalyticsTracker />
                </Suspense>
                {isDevAuthBypassEnabled ? (
                  <div className="w-full bg-amber-200 px-4 py-2 text-center text-xs font-semibold tracking-wide text-amber-950">
                    DEV_AUTH_BYPASS is ON: authentication and route protection are
                    bypassed.
                  </div>
                ) : null}
                <main
                  id="main-content"
                  tabIndex={-1}
                  className="flex-1 flex flex-col pt-16 lg:pt-[72px] focus:outline-none"
                >
                  {children}
                </main>
                <SpeedInsights />
              </TooltipProvider>
            </AppProviders>
            <div data-sx-global-footer="">
              <GlobalShellExclusions
                slot="footer"
                activeHomepageVersion={activeHomepageVersion}
              >
                <Footer />
              </GlobalShellExclusions>
            </div>
          </div>
        </RootIntlProvider>
        <Analytics />
      </body>
    </html>
  );
}
