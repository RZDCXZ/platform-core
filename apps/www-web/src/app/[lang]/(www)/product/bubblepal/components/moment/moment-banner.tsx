import { ProductMomentDesktop } from "./moment-desktop";
import { ProductMomentMobile } from "./moment-mobile";

export function ProductMomentBanner({ dict }: { dict: any }) {
  return (
    <>
      <ProductMomentDesktop dict={dict} />
      <ProductMomentMobile />
    </>
  );
}
