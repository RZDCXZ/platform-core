import { HomeHeroDesktop } from "./hero-desktop";
import { HomeHeroMobile } from "./hero-mobile";

interface HomeHeroBannerProps {
  videoUrl?: string;
}

export function HomeHeroBanner({ videoUrl }: HomeHeroBannerProps) {
  return (
    <>
      <HomeHeroDesktop videoUrl={videoUrl} />
      <HomeHeroMobile videoUrl={videoUrl} />
    </>
  );
}
