"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { useLang, LANGUAGES } from "src/lib/i18n";
import { useDotButton } from "../comment/embla-carousel-dot-buttons";

interface HomeFeatureProps {
  imageUrls?: string[];
}

export function HomeFeatureMobile({ imageUrls }: HomeFeatureProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center" },
    [Autoplay({ playOnInit: true, delay: 3000 })],
  );
  const { selectedIndex, scrollSnaps } = useDotButton(emblaApi);
  const lang = useLang();
  return (
    <div className="custom-em customMobile:block relative hidden size-full overflow-hidden">
      <div className="mb-6 flex w-full flex-col justify-center">
        {lang === LANGUAGES.EN ? (
          <>
            <MagicWords
              className="flex items-center justify-center font-bold"
              delay={0.05}
              fontSize={1.2}
              fromColor="black"
              lineHeight={1.5}
              text="Many unexpected"
              unit="em"
            />
            <MagicWords
              className="flex items-center justify-center font-bold"
              delay={0.05}
              fontSize={1.2}
              fromColor="black"
              lineHeight={1.5}
              text="magic features"
              totalDelay={0.9}
              unit="em"
            />
          </>
        ) : (
          <>
            <MagicWords
              className="flex flex-wrap items-center justify-center font-bold"
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="更多意想不到的"
            />
            <MagicWords
              className="flex flex-wrap items-center justify-center font-bold"
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="游戏体验"
              totalDelay={0.4}
            />
          </>
        )}
      </div>
      <section className="embla">
        <div className="embla__viewport overflow-hidden" ref={emblaRef}>
          <div
            className={`embla__container flex w-full ${lang === LANGUAGES.EN ? "font-poppins" : "font-noto"}`}
          >
            <div
              className="embla_slide relative h-[21em] w-[18em] min-w-0 flex-none"
              key={1}
            >
              <Image
                alt="feature-1"
                className="rounded-[0.8em] p-[0.5em]"
                fill
                src={imageUrls?.[0] || "/assets/mobile-home/feature-1.png"}
              />
            </div>
            <div
              className="embla_slide relative h-[21em] w-[18em] min-w-0 flex-none"
              key={2}
            >
              <Image
                alt="feature-2"
                className="rounded-[0.8em] p-[0.5em]"
                fill
                src={imageUrls?.[1] || "/assets/mobile-home/feature-2.png"}
              />
            </div>
            <div
              className="embla_slide relative h-[21em] w-[18em] min-w-0 flex-none"
              key={3}
            >
              <Image
                alt="feature-3"
                className="rounded-[0.8em] p-[0.5em]"
                fill
                src={imageUrls?.[2] || "/assets/mobile-home/feature-3.png"}
              />
            </div>
            <div
              className="embla_slide relative h-[21em] w-[18em] min-w-0 flex-none"
              key={4}
            >
              <Image
                alt="feature-4"
                className="rounded-[0.8em] p-[0.5em]"
                fill
                src={imageUrls?.[3] || "/assets/mobile-home/feature-4.png"}
              />
            </div>
          </div>
        </div>
        <div className="embla__controls">
          <div className="embla__dots">
            {scrollSnaps.map((_, index) => (
              <div
                className={"embla__dot".concat(
                  index === selectedIndex ? "embla__dot--selected" : "",
                )}
                key={`${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
