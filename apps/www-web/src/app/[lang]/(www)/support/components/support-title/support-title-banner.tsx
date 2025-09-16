import { SupportTitleWithDesktop } from "./desktop-title";
import { SupportTitleWithMobile } from "./mobile-title";

interface ComponentProps {
  dict: any;
}

export function SupportTitleBanner({
  dict,
}: ComponentProps) {
  return (
    <>
      <SupportTitleWithDesktop dict={dict} />
      <SupportTitleWithMobile dict={dict} />
    </>
  );
}
