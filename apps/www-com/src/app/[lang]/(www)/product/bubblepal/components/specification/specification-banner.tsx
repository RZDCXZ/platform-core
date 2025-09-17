import { ProductSpecificationDesktop } from "./specification-desktop";
import { ProductSpecificationMobile } from "./specification-mobile";

export function ProductSpecificationBanner() {
  return (
    <>
      <ProductSpecificationDesktop />
      <ProductSpecificationMobile />
    </>
  );
}
