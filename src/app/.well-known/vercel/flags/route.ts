import { mergeProviderData } from "flags";
import { createFlagsDiscoveryEndpoint, getProviderData } from "flags/next";
import { getProviderData as getStatsigProviderData } from "@flags-sdk/statsig";
import * as flags from "@/flags";

export const GET = createFlagsDiscoveryEndpoint(async () => {
  const localProviderData = getProviderData(flags);
  const consoleApiKey = process.env.STATSIG_CONSOLE_API_KEY?.trim();

  if (!consoleApiKey) {
    return localProviderData;
  }

  try {
    const statsigProviderData = await getStatsigProviderData({
      consoleApiKey,
      projectId: process.env.STATSIG_PROJECT_ID?.trim() || undefined,
    });

    return mergeProviderData([localProviderData, statsigProviderData]);
  } catch (error) {
    console.warn(
      "[flags] Failed to fetch Statsig Console metadata; returning local definitions.",
      error instanceof Error ? error.message : String(error),
    );
    return localProviderData;
  }
});
