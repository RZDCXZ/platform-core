"use client";

import { MOBILE_MAX_WIDTH } from "src/config";
import { useWindowSizeContext } from "src/contexts";
import { HomeHero } from "src/features/home";
import { HeroDesktop } from "./hero-desktop";
import { HeroMobile } from "./hero-mobile";

interface HeroBannerProps {
  hero?: HomeHero[];
}
export function HeroBanner({ hero }: HeroBannerProps) {
  const { width } = useWindowSizeContext();
  const isMobile = width !== undefined && width <= MOBILE_MAX_WIDTH;

  return isMobile ? <HeroMobile hero={hero} /> : <HeroDesktop hero={hero} />;
}
