"use client";

import { MOBILE_MAX_WIDTH } from "src/config";
import { useWindowSizeContext } from "src/contexts";
import { HeroDesktop } from "./hero-desktop";
import { HeroMobile } from "./hero-mobile";
import type { HomeHero } from "src/features/pms";

interface HeroProps {
  lang: string;
  hero?: HomeHero[];
}
export function Hero({ lang, hero }: HeroProps) {
  const { width } = useWindowSizeContext();
  const isMobile = width !== undefined && width <= MOBILE_MAX_WIDTH;

  return isMobile ? (
    <HeroMobile lang={lang} hero={hero} />
  ) : (
    <HeroDesktop lang={lang} hero={hero} />
  );
}
