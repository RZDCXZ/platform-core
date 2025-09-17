import { ProductStory } from "./story-desktop";
import { ProductStoryMobile } from "./story-mobile";

export function ProductStoryBanner() {
  return (
    <>
      <ProductStory />
      <ProductStoryMobile />
    </>
  );
}
