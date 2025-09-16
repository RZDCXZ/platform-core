import { ProductSafetyDesktop } from "./safety-desktop";
import { ProductSafetyMobile } from "./safety-mobile";

export function ProductSafetyBanner({ dict }: { dict: any }) {
  return (
    <>
      <ProductSafetyDesktop dict={dict} />
      <ProductSafetyMobile dict={dict} />
    </>
  );
}
