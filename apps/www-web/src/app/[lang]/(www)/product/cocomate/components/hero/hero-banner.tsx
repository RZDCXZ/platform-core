import { CocomateHero } from "src/features/product/cocomate/type";
import { HeroDesktop } from "./hero-desktop";
import { HeroMobile } from "./hero-mobile";

interface HeroBannerProps {
  hero?: CocomateHero;
}

export function HeroBanner({ hero }: HeroBannerProps) {
  return (
    <>
      <HeroDesktop hero={hero} />
      <HeroMobile hero={hero} />
    </>
  );
}
