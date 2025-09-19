import { ApplicationImage } from "src/features/application/type";
import ApplicationIntroduceDesktop from "./desktop-application-introduce";
import { ApplicationIntroduceMobile } from "./mobile-application-introduce";

interface IntroduceBannerProps {
  images?: ApplicationImage;
}
export function ApplicationIntroduceBanner({ images }: IntroduceBannerProps) {
  return (
    <>
      <ApplicationIntroduceDesktop images={images} />
      <ApplicationIntroduceMobile images={images} />
    </>
  );
}
