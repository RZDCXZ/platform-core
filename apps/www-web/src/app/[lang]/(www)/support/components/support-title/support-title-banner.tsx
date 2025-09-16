import { SupportTitleWithDesktop } from "./desktop-title";
import { SupportTitleWithMobile } from "./mobile-title";

interface ComponentProps {
  lang: string;
  dict: any;
}

export function SupportTitleBanner({
  lang,
  dict,
}: ComponentProps) {
  return (
    <>
      <SupportTitleWithDesktop dict={dict} lang={lang} />
      <SupportTitleWithMobile dict={dict} lang={lang} />
    </>
  );
}
