import { SafetyDesktop } from "./safety-desktop";
import { SafetyMobile } from "./safety-mobile";

export function SafetyBanner() {
  return (
    <>
      <SafetyDesktop />
      <SafetyMobile />
    </>
  );
}
