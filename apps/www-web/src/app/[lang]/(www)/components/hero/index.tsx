"use client";

import { MOBILE_MAX_WIDTH } from "src/config";
import { useWindowSizeContext } from "src/contexts";
import { HeroDesktop } from "./hero-desktop";
import { HeroMobile } from "./hero-mobile";
import type { HomeHero } from "src/features/pms";

interface HeroProps {
  hero?: HomeHero[];
}
export function Hero({ hero }: HeroProps) {
  const { width } = useWindowSizeContext();
  const isMobile = width !== undefined && width <= MOBILE_MAX_WIDTH;

  return isMobile ? (
    <HeroMobile hero={hero} />
  ) : (
    <HeroDesktop hero={hero} />
  );
}
