import { ProductStoryDesktop } from "./story-desktop";
import { ProductStoryMobile } from "./story-mobile";

export function ProductStoryBanner({ dict }: { dict: any }) {
  return (
    <>
      <ProductStoryDesktop dict={dict} />
      <ProductStoryMobile dict={dict} />
    </>
  );
}
