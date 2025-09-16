import { HomeFeatureDesktop } from "./feature-desktop";
import { HomeFeatureMobile } from "./feature-mobile";

interface HomeFeatureBannerProps {
  imageUrls?: string[];
}

export function HomeFeatureBanner({ imageUrls }: HomeFeatureBannerProps) {
  return (
    <>
      <HomeFeatureDesktop imageUrls={imageUrls} />
      <HomeFeatureMobile imageUrls={imageUrls} />
    </>
  );
}
