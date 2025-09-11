import { SpecificationDesktop } from "./specification-desktop";
import { SpecificationMobile } from "./specification-mobile";

export function SpecificationBanner({ lang }: { lang: string }) {
  return (
    <>
      <SpecificationDesktop lang={lang} />
      <SpecificationMobile lang={lang} />
    </>
  );
}
