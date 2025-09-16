import { ProductCharacterDesktop } from "./character-desktop";
import { ProductCharacterMobile } from "./character-mobile";

export function ProductCharacterBanner() {
  return (
    <>
      <ProductCharacterDesktop />
      <ProductCharacterMobile />
    </>
  );
}
