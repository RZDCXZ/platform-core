import { AboutUsContentDesktop } from "./desktop-content";
import { AboutUsContentMobile } from "./mobile-content";

export function AboutUsContentBanner({ lang }: { lang: string }) {
  return (
    <>
      <AboutUsContentDesktop lang={lang} />
      <AboutUsContentMobile lang={lang} />
    </>
  );
}
