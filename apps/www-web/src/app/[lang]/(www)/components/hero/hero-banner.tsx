"use client";

import { HomeHero } from "src/features/home";
import { HeroDesktop } from "./hero-desktop";
import { HeroMobile } from "./hero-mobile";

interface HeroBannerProps {
  hero?: HomeHero[];
}
export function HeroBanner({ hero }: HeroBannerProps) {
  return (
    <>
      <HeroMobile hero={hero} />
      <HeroDesktop hero={hero} />
    </>
  );
}
