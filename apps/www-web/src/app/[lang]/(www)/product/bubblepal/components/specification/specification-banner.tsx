import { ProductSpecification } from "./specification-desktop";
import { ProductSpecificationMobile } from "./specification-mobile";

export function ProductSpecificationBanner() {
  return (
    <>
      <ProductSpecification />
      <ProductSpecificationMobile />
    </>
  );
}
