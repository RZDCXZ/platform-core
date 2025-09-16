import { ProductHeroDesktop } from "./hero-desktop";
import { ProductHeroMobile } from "./hero-mobile";

interface ComponentProps {
  videoUrl?: string;
}

export function ProductHeroBanner({ videoUrl }: ComponentProps) {
  return (
    <>
      <ProductHeroDesktop videoUrl={videoUrl} />
      <ProductHeroMobile videoUrl={videoUrl} />
    </>
  );
}
