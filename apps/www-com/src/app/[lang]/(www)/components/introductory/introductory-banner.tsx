import { HomeFeature } from "src/features/home";
import { HomeIntroductoryDesktop } from "./introductory-desktop";
import { HomeIntroductoryMobile } from "./introductory-mobile";

interface HomeIntroductoryBannerProps {
  feature?: HomeFeature;
}

export function HomeIntroductoryBanner({
  feature,
}: HomeIntroductoryBannerProps) {
  return (
    <>
      <HomeIntroductoryDesktop feature={feature} />
      <HomeIntroductoryMobile feature={feature} />
    </>
  );
}
