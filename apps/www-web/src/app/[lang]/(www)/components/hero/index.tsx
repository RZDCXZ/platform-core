"use client";

import { MOBILE_MAX_WIDTH } from "src/config";
import { useWindowSizeContext } from "src/contexts";
import { HeroDesktop } from "./hero-desktop";
import { HeroMobile } from "./hero-mobile";

interface HeroProps {
  lang: string;
  videoUrl?: string;
}

export function Hero({ lang, videoUrl }: HeroProps) {
  const { width } = useWindowSizeContext();
  const isMobile = width !== undefined && width <= MOBILE_MAX_WIDTH;

  return isMobile ? (
    <HeroMobile lang={lang} videoUrl={videoUrl} />
  ) : (
    <HeroDesktop lang={lang} videoUrl={videoUrl} />
  );
}
