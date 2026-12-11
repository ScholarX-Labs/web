import Image from "next/image";
import { getTranslations } from "next-intl/server";
import {
  CtaGroup,
  SectionHeading,
  SectionShell,
} from "@/components/marketing";
import type { Locale } from "@/lib/i18n/locales";

export async function CommunitySection({
  locale,
  destination,
}: {
  locale: Locale;
  destination: string;
}) {
  const [t, tAbout] = await Promise.all([
    getTranslations({ locale, namespace: "home.community" }),
    getTranslations({ locale, namespace: "about.people" }),
  ]);

  return (
    <SectionShell
      id="community"
      ariaLabelledBy="community-heading"
      containerWidth="wide"
      className="border-b border-border/50 bg-[linear-gradient(180deg,#F2F8FC_0%,#FAFBFD_100%)] dark:bg-none dark:bg-muted/20"
    >
      <div className="flex flex-col gap-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-3 text-start">
            <SectionHeading
              id="community-heading"
              eyebrow={t("eyebrow")}
              title={t("title")}
              description={t("paragraph1")}
            />
            <p className="text-base leading-relaxed text-muted-foreground">
              {t("paragraph2")}
            </p>
          </div>

          <CtaGroup
            brandGradient
            primary={{
              label: t("cta"),
              href: destination,
              ctaId: "home_community_sessions",
              ctaPlacement: "home_community",
              external: true,
            }}
            className="w-full shrink-0 sm:w-auto"
          />
        </div>

        {/* Equal top-aligned editorial photo pairing */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="sx-photo-bezel rounded-[1.75rem] p-2 lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.25rem] bg-muted">
              <Image
                src="/about/img-3.png"
                alt={tAbout("gallery.img3Alt")}
                fill
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="object-cover object-center"
              />
            </div>
          </div>

          <div className="sx-photo-bezel flex flex-col rounded-[1.75rem] p-2 lg:col-span-5">
            <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden rounded-[1.25rem] bg-muted lg:aspect-auto">
              <Image
                src="/about/img-2.png"
                alt={tAbout("gallery.img2Alt")}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
