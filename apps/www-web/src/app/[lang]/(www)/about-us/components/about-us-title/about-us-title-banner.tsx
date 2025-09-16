import { AboutUsImage } from "src/features/about-us";
import { AboutUsTitleDesktop } from "./desktop-title";
import { AboutUsTitleMobile } from "./mobile-title";

interface ComponentProps {
  lang: string;
  image?: AboutUsImage;
}

export function AboutUsTitleBanner({ lang, image }: ComponentProps) {
  return (
    <>
      <AboutUsTitleDesktop lang={lang} imageUrl={image?.webUrl} />
      <AboutUsTitleMobile lang={lang} imageUrl={image?.mobileUrl} />
    </>
  );
}
