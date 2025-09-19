import { HomeFeatureDesktop } from "./feature-desktop";
import { HomeFeatureMobile } from "./feature-mobile";

interface HomeFeatureBannerProps {
  webUrls?: string[];
  mobileUrls?: string[];
}

export function HomeFeature({ webUrls, mobileUrls }: HomeFeatureBannerProps) {
  return (
    <>
      <HomeFeatureDesktop imageUrls={webUrls} />
      <HomeFeatureMobile imageUrls={mobileUrls} />
    </>
  );
}
