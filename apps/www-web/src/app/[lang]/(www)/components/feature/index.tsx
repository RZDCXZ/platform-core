"use client";

import { HomeFeatureWithWeb } from "./feature-desktop";
import { HomeFeatureWithMobile } from "./feature-mobile";

interface HomeFeatureProps {
  imageUrls?: string[];
}

export function HomeFeature({ imageUrls }: HomeFeatureProps) {
  return (
    <>
      <HomeFeatureWithWeb imageUrls={imageUrls} />
      <HomeFeatureWithMobile imageUrls={imageUrls} />
    </>
  );
}

export { HomeFeatureWithWeb, HomeFeatureWithMobile };
