import { SpecificationDesktop } from "./specification-desktop";
import { SpecificationMobile } from "./specification-mobile";

export function SpecificationBanner() {
  return (
    <>
      <SpecificationDesktop />
      <SpecificationMobile />
    </>
  );
}
