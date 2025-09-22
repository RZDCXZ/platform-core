"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useDotButton } from "src/components/carousel";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface HomeFeatureMobileProps {
  imageUrls?: string[];
}

export function HomeFeatureMobile({ imageUrls }: HomeFeatureMobileProps) {
  const lang = useLang();

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center" },
    [Autoplay({ playOnInit: true, delay: 3000 })],
  );
  const { selectedIndex, scrollSnaps } = useDotButton(emblaApi);

  return (
    <div className="custom-em customMobile:block mb-17 relative mt-16 hidden size-full overflow-hidden">
      <div className="mb-6 flex w-full flex-col justify-center">
        {lang === LANGUAGES.EN ? (
          <>
            <MagicWords
              className="flex items-center justify-center font-bold"
              delay={0.05}
              fontSize={1.2}
              fromColor="black"
              lineHeight={1.5}
              fontFamily="Noto Sans S Chinese"
              text="Get Ready for"
              unit="em"
            />
            <MagicWords
              className="flex items-center justify-center font-bold"
              delay={0.05}
              fontSize={1.2}
              fromColor="black"
              fontFamily="Noto Sans S Chinese"
              lineHeight={1.5}
              text="a Fantastic AI Ride!"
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
              text="与你一同"
            />
            <MagicWords
              className="flex flex-wrap items-center justify-center font-bold"
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="踏上这场 AI 奇旅"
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
            {(
              imageUrls || [
                "/assets/mobile-home/feature-2.png",
                "/assets/mobile-home/feature-3.png",
                "/assets/mobile-home/feature-1.png",
                "/assets/mobile-home/feature-4.png",
              ]
            ).map((imageUrl, index) => (
              <div
                className="embla_slide relative h-[21em] w-[18em] min-w-0 flex-none"
                key={index}
              >
                <Image
                  alt={`feature-${index + 1}`}
                  className="rounded-[0.8em] p-[0.5em]"
                  fill
                  src={imageUrl}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="embla__controls">
          <div className="embla__dots">
            {scrollSnaps.map((_, index) => (
              <div
                className={`embla__dot ${index === selectedIndex ? "embla__dot--selected rounded-lg!" : ""}`}
                key={`${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
