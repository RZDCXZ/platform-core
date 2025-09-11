import { IntelligenceDesktop } from "./intelligence-desktop";
import { IntelligenceMobile } from "./intelligence-mobile";

export function IntelligenceBanner({ lang }: { lang: string }) {
  return (
    <>
      <IntelligenceDesktop lang={lang} />
      <IntelligenceMobile lang={lang} />
    </>
  );
}
