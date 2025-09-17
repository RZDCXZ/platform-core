import { ProductStoryDesktop } from "./story-desktop";
import { ProductStoryMobile } from "./story-mobile";

export function ProductStoryBanner() {
  return (
    <>
      <ProductStoryDesktop />
      <ProductStoryMobile />
    </>
  );
}
