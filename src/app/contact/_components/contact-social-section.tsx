import { Facebook, Instagram, Linkedin, MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SectionHeading, SectionShell } from "@/components/marketing";
import { SITE_CONTENT } from "@/config/site-content";

export async function ContactSocialSection() {
  const [t, tCommon] = await Promise.all([
    getTranslations("contact.social"),
    getTranslations("common.footer"),
  ]);

  const socials = [
    {
      name: tCommon("socialInstagram"),
      href: SITE_CONTENT.socialLinks.instagram,
      icon: Instagram,
    },
    {
      name: tCommon("socialFacebook"),
      href: SITE_CONTENT.socialLinks.facebook,
      icon: Facebook,
    },
    {
      name: tCommon("socialLinkedIn"),
      href: SITE_CONTENT.socialLinks.linkedin,
      icon: Linkedin,
    },
    ...(SITE_CONTENT.socialLinks.whatsappChannel
      ? [
          {
            name: tCommon("socialWhatsApp"),
            href: SITE_CONTENT.socialLinks.whatsappChannel,
            icon: MessageCircle,
          },
        ]
      : []),
  ];

  return (
    <SectionShell
      id="follow-scholarx"
      ariaLabelledBy="contact-social-heading"
      surface="dark"
    >
      <div className="flex flex-col items-center gap-6 text-center">
        <SectionHeading
          id="contact-social-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          align="center"
          inverted
        />

        <div className="flex flex-wrap items-center justify-center gap-3">
          {socials.map(({ name, href, icon: Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{name}</span>
            </a>
          ))}
        </div>

        <p className="pt-2 text-sm font-semibold uppercase tracking-[0.18em] text-blue-200">
          {t("brandSignOff")}
        </p>
      </div>
    </SectionShell>
  );
}
