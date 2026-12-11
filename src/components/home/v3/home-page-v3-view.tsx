import type { Locale } from "@/lib/i18n/locales";
import { getHomeViewModel } from "@/lib/home/home-view-model";
import { HomepageVersionSwitcher } from "@/components/home/homepage-version-switcher";
import { V3HeroSection } from "./v3-hero-section";
import { V3WhatIsSection } from "./v3-what-is-section";
import { V3DiscoverSection } from "./v3-discover-section";
import { V3PrepareSection } from "./v3-prepare-section";
import { V3CommunitySection } from "./v3-community-section";
import { V3SummitSection } from "./v3-summit-section";
import { V3ImpactSection } from "./v3-impact-section";
import { V3StoriesSection } from "./v3-stories-section";
import { V3OurStorySection } from "./v3-our-story-section";
import { V3FinalCTASection } from "./v3-final-cta-section";
import { V3Footer } from "./v3-footer";

export function HomePageV3View({
  locale,
  isPreviewRoute = false,
  showStudentStories = true,
}: {
  locale: Locale;
  isPreviewRoute?: boolean;
  showStudentStories?: boolean;
}) {
  const viewModel = getHomeViewModel();
  const showSwitcher = isPreviewRoute;

  return (
    <div
      data-sx-v3-page="true"
      className="sx-v3-typography relative flex w-full flex-col overflow-x-clip bg-white text-[#0B1F33]"
    >
      <V3HeroSection locale={locale} />
      <V3WhatIsSection locale={locale} />
      <V3DiscoverSection locale={locale} chips={viewModel.discoverChips} />
      <V3PrepareSection locale={locale} />
      <V3CommunitySection
        locale={locale}
        destination={viewModel.communityDestination}
      />
      <V3SummitSection locale={locale} summit={viewModel.summit} />
      <V3ImpactSection locale={locale} metrics={viewModel.impactMetrics} />
      {showStudentStories ? <V3StoriesSection locale={locale} /> : null}
      <V3OurStorySection locale={locale} />
      <V3FinalCTASection locale={locale} />
      <V3Footer locale={locale} />
      {showSwitcher ? <HomepageVersionSwitcher currentVersion="v3" /> : null}
    </div>
  );
}
