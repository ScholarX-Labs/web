import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { generateLocalizedMetadata } from "@/lib/i18n/metadata";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { SectionHeading, SectionShell } from "@/components/marketing";
import ContactForm from "./_components/ContactForm";
import { ContactChannelsSection } from "./_components/contact-channels-section";
import { ContactSocialSection } from "./_components/contact-social-section";

export const revalidate = 86400;
export const dynamic = "force-static";

export async function generateMetadata() {
  const requestedLocale = await getLocale().catch(() => DEFAULT_LOCALE);
  const locale: Locale = isLocale(requestedLocale)
    ? requestedLocale
    : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "contact" });

  return generateLocalizedMetadata({
    locale,
    title: t("meta.title"),
    description: t("meta.description"),
    pathname: ROUTES.CONTACT,
  });
}

export default async function ContactPage() {
  const t = await getTranslations("contact.hero");

  return (
    <div className="relative flex w-full flex-col overflow-x-clip">
      <SectionShell
        id="contact-hero"
        ariaLabelledBy="contact-hero-heading"
        surface="tinted"
        spacing="spacious"
        className="border-b border-border/50"
      >
        <SectionHeading
          id="contact-hero-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          as="h1"
        />
      </SectionShell>

      <ContactChannelsSection />

      <SectionShell
        id="contact-form-section"
        ariaLabelledBy="contact-form-heading"
        containerWidth="narrow"
        className="relative"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(51,153,204,0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(51,153,204,0.12),transparent_70%)]"
        />
        <Suspense fallback={null}>
          <ContactForm />
        </Suspense>
      </SectionShell>

      <ContactSocialSection />
    </div>
  );
}
