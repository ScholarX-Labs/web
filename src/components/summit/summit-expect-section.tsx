import { BookOpen, Compass, Sparkles, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  PillarCard,
  SectionHeading,
  SectionShell,
} from "@/components/marketing";

const EXPECT_PILLARS = [
  { key: "learn", icon: BookOpen },
  { key: "connect", icon: Users },
  { key: "discover", icon: Compass },
  { key: "inspired", icon: Sparkles },
] as const;

export async function SummitExpectSection() {
  const t = await getTranslations("summit.expect");

  return (
    <SectionShell id="what-to-expect" ariaLabelledBy="summit-expect-heading">
      <div className="flex flex-col gap-10">
        <SectionHeading
          id="summit-expect-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXPECT_PILLARS.map(({ key, icon: Icon }) => (
            <PillarCard
              key={key}
              icon={<Icon className="size-5" />}
              title={t(`pillars.${key}.title`)}
              body={t(`pillars.${key}.body`)}
            />
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
