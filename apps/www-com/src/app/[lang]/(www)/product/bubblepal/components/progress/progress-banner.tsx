import { ProductProgressDesktop } from "./progress-desktop";
import { ProductProgressMobile } from "./progress-mobile";

export function ProductProgressBanner({ dict }: { dict: any }) {
  return (
    <>
      <ProductProgressDesktop dict={dict} />
      <ProductProgressMobile />
    </>
  );
}
