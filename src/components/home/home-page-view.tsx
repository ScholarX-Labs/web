import type { Locale } from "@/lib/i18n/locales";
import { getHomeViewModel } from "@/lib/home/home-view-model";
import {
  getActiveHomepageVersion,
  type HomepageVersion,
} from "@/lib/home/homepage-versions";
import { HomePageV3View } from "@/components/home/v3/home-page-v3-view";
import { HeroSection } from "@/components/home/hero-section";
import { WhatIsSection } from "@/components/home/what-is-section";
import { DiscoverSection } from "@/components/home/discover-section";
import { PrepareSection } from "@/components/home/prepare-section";
import { CommunitySection } from "@/components/home/community-section";
import { SummitTeaserSection } from "@/components/home/summit-teaser-section";
import { ImpactSection } from "@/components/home/impact-section";
import { StudentStoriesSection } from "@/components/home/student-stories-section";
import { OurStorySection } from "@/components/home/our-story-section";
import { HomeCTASection } from "@/components/home/home-cta-section";

export function HomePageView({
  locale,
  version,
  isPreviewRoute = false,
  showStudentStories = true,
}: {
  locale: Locale;
  version?: HomepageVersion;
  isPreviewRoute?: boolean;
  showStudentStories?: boolean;
}) {
  const resolvedVersion = version ?? getActiveHomepageVersion();

  if (resolvedVersion === "v3") {
    return (
      <HomePageV3View
        locale={locale}
        isPreviewRoute={isPreviewRoute}
        showStudentStories={showStudentStories}
      />
    );
  }

  const viewModel = getHomeViewModel();

  return (
    <div className="relative flex w-full flex-col overflow-x-clip">
      <HeroSection locale={locale} />
      <WhatIsSection locale={locale} />
      <DiscoverSection locale={locale} chips={viewModel.discoverChips} />
      <PrepareSection locale={locale} />
      <CommunitySection
        locale={locale}
        destination={viewModel.communityDestination}
      />
      <SummitTeaserSection locale={locale} summit={viewModel.summit} />
      <ImpactSection locale={locale} metrics={viewModel.impactMetrics} />
      <StudentStoriesSection locale={locale} />
      <OurStorySection locale={locale} />
      <HomeCTASection locale={locale} />
    </div>
  );
}
