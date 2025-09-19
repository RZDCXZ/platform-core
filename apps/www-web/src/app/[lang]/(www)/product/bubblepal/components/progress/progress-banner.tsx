import { ProductProgressDesktop } from "./progress-desktop";
import { ProductProgressMobile } from "./progress-mobile";

export function ProductProgressBanner() {
  return (
    <>
      <ProductProgressDesktop />
      <ProductProgressMobile />
    </>
  );
}
