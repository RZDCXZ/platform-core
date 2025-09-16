import { ProductSpecificationDesktop } from "./specification-desktop";
import { ProductSpecificationMobile } from "./specification-mobile";

export function ProductSpecificationBanner({ dict }: { dict: any }) {
  return (
    <>
      <ProductSpecificationDesktop dict={dict} />
      <ProductSpecificationMobile dict={dict} />
    </>
  );
}
