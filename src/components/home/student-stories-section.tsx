import { getTranslations } from "next-intl/server";
import {
  SectionHeading,
  SectionShell,
  TestimonialCard,
  type TestimonialCardProps,
} from "@/components/marketing";
import type { Locale } from "@/lib/i18n/locales";

export interface StudentStoriesSectionProps {
  locale: Locale;
  testimonials?: readonly TestimonialCardProps[];
}

const MINIMUM_APPROVED_TESTIMONIALS = 3;

export async function StudentStoriesSection({
  locale,
  testimonials = [],
}: StudentStoriesSectionProps) {
  const validTestimonials = testimonials.filter(
    (item) => item.quote.trim().length > 0 && item.name.trim().length > 0,
  );

  if (validTestimonials.length < MINIMUM_APPROVED_TESTIMONIALS) {
    return null;
  }

  const t = await getTranslations({ locale, namespace: "home.stories" });

  return (
    <SectionShell
      id="student-stories"
      ariaLabelledBy="stories-heading"
      surface="muted"
      containerWidth="wide"
    >
      <div className="flex flex-col gap-10">
        <SectionHeading
          id="stories-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {validTestimonials.slice(0, 3).map((item) => (
            <TestimonialCard key={item.name} {...item} />
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
