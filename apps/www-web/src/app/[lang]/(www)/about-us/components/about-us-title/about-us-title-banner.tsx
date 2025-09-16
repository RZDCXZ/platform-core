import { AboutUsImage } from "src/features/about-us";
import { AboutUsTitleDesktop } from "./desktop-title";
import { AboutUsTitleMobile } from "./mobile-title";

interface ComponentProps {
  image?: AboutUsImage;
}

export function AboutUsTitleBanner({ image }: ComponentProps) {
  return (
    <>
      <AboutUsTitleDesktop imageUrl={image?.webUrl} />
      <AboutUsTitleMobile imageUrl={image?.mobileUrl} />
    </>
  );
}
