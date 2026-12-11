import Image from "next/image";
import { Facebook, Heart, Instagram, Linkedin, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SITE_CONTENT } from "@/config/site-content";
import type { Locale } from "@/lib/i18n/locales";
import { Link } from "@/lib/i18n/navigation";
import { ROUTES } from "@/lib/routes";

export async function V3Footer({
  locale,
  isHomeRoute = true,
}: {
  locale: Locale;
  isHomeRoute?: boolean;
}) {
  const [tCommon, tV3] = await Promise.all([
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "home.v3.footer" }),
  ]);

  const year = new Date().getFullYear();

  const resolveHomeAnchor = (hash: string) =>
    isHomeRoute ? hash : `${ROUTES.HOME}${hash}`;

  const socialItems = [
    {
      label: tCommon("footer.socialLinkedIn"),
      href: SITE_CONTENT.socialLinks.linkedin,
      icon: Linkedin,
    },
    {
      label: tCommon("footer.socialFacebook"),
      href: SITE_CONTENT.socialLinks.facebook,
      icon: Facebook,
    },
    {
      label: tCommon("footer.socialInstagram"),
      href: SITE_CONTENT.socialLinks.instagram,
      icon: Instagram,
    },
    {
      label: tCommon("footer.contact"),
      href: `mailto:${SITE_CONTENT.contactInfo.email}`,
      icon: Mail,
    },
  ];

  const platformLinks = [
    { label: tCommon("nav.opportunities"), href: ROUTES.OPPORTUNITIES },
    { label: tCommon("nav.aiSearch"), href: ROUTES.AI_SEARCH },
    { label: tCommon("nav.bootcamp"), href: ROUTES.BOOTCAMP },
    { label: tCommon("nav.courses"), href: ROUTES.COURSES },
  ];

  const communityLinks = [
    { label: tV3("communityLinks.about"), href: ROUTES.ABOUT },
    {
      label: tV3("communityLinks.community"),
      href: resolveHomeAnchor("#community"),
    },
    { label: tV3("communityLinks.summit"), href: ROUTES.SUMMIT },
    {
      label: tV3("communityLinks.ourStory"),
      href: resolveHomeAnchor("#our-story"),
    },
  ];

  return (
    <footer className="bg-[#081923] text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Brand Column */}
          <div className="flex flex-col items-start gap-5 text-start lg:col-span-5">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-white p-1">
                <Image
                  src="/ScholarX-Logo-Icon-Blue_ScholarX.svg"
                  alt=""
                  width={24}
                  height={24}
                  loading="eager"
                  unoptimized
                  className="size-full object-contain"
                />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                ScholarX
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-slate-300/80">
              {tV3("tagline")}
            </p>

            <div className="flex items-center gap-2.5">
              {socialItems.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    href.startsWith("http") ? "noopener noreferrer" : undefined
                  }
                  aria-label={label}
                  className="inline-flex size-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] text-slate-300 transition-colors hover:border-[#2596CE]/60 hover:bg-[#2596CE]/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Right Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div className="flex flex-col gap-3 text-start">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                {tV3("platformTitle")}
              </h3>
              <ul className="flex flex-col gap-2.5 text-sm text-slate-300">
                {platformLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 text-start">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                {tV3("communityTitle")}
              </h3>
              <ul className="flex flex-col gap-2.5 text-sm text-slate-300">
                {communityLinks.map((item) => (
                  <li key={item.href}>
                    {item.href.startsWith("#") ? (
                      <a
                        href={item.href}
                        className="transition-colors hover:text-white"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="transition-colors hover:text-white"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 flex flex-col gap-3 text-start sm:col-span-1">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                {tV3("connectTitle")}
              </h3>
              <ul className="flex flex-col gap-2.5 text-sm text-slate-300">
                <li>
                  <a
                    href={
                      SITE_CONTENT.socialLinks.whatsappChannel ??
                      SITE_CONTENT.socialLinks.instagram
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    {tV3("connectLinks.whatsapp")}
                  </a>
                </li>
                <li>
                  <Link
                    href={ROUTES.CONTACT}
                    className="transition-colors hover:text-white"
                  >
                    {tV3("connectLinks.contact")}
                  </Link>
                </li>
                <li>
                  <Link
                    href={ROUTES.CONTACT}
                    className="transition-colors hover:text-white"
                  >
                    {tV3("connectLinks.partner")}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>{tV3("copyright", { year })}</p>
          <p className="inline-flex items-center gap-1.5 text-slate-400">
            <span>{tV3("madeInEgypt")}</span>
            <Heart
              className="size-3.5 fill-rose-400 text-rose-400"
              aria-hidden="true"
            />
          </p>
        </div>
      </div>
    </footer>
  );
}
