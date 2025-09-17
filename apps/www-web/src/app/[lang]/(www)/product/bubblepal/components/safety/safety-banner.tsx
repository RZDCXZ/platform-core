import { ProductSafety } from "./safety-desktop";
import { ProductSafetyMobile } from "./safety-mobile";

export function ProductSafetyBanner() {
  return (
    <>
      <ProductSafety />
      <ProductSafetyMobile />
    </>
  );
}
