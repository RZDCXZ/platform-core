import { HeroDesktop } from "./hero-desktop";
import { HeroMobile } from "./hero-mobile";

interface ComponentProps {
  lang: string;
  videoUrl?: string;
}

export function HeroBanner({ lang, videoUrl }: ComponentProps) {
  return (
    <>
      <HeroDesktop lang={lang} videoUrl={videoUrl} />
      <HeroMobile lang={lang} videoUrl={videoUrl} />
    </>
  );
}
