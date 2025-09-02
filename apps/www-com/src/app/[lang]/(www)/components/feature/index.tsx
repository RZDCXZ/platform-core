"use client";

import { HomeFeatureWithWeb } from "./feature-desktop";
import { HomeFeatureWithMobile } from "./feature-mobile";

interface HomeFeatureProps {
  lang: string;
  imageUrls?: string[];
}

export function HomeFeature({ lang, imageUrls }: HomeFeatureProps) {
  return (
    <>
      <HomeFeatureWithWeb lang={lang} imageUrls={imageUrls} />
      <HomeFeatureWithMobile lang={lang} imageUrls={imageUrls} />
    </>
  );
}

export { HomeFeatureWithWeb, HomeFeatureWithMobile };
