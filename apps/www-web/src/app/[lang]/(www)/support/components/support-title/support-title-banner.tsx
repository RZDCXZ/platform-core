import { SupportTitleWithDesktop } from "./desktop-title";
import { SupportTitleWithMobile } from "./mobile-title";

export function SupportTitleBanner() {
  return (
    <>
      <SupportTitleWithDesktop />
      <SupportTitleWithMobile />
    </>
  );
}
