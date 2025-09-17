import { ProductSafetyDesktop } from "./safety-desktop";
import { ProductSafetyMobile } from "./safety-mobile";

export function ProductSafetyBanner() {
  return (
    <>
      <ProductSafetyDesktop />
      <ProductSafetyMobile />
    </>
  );
}
