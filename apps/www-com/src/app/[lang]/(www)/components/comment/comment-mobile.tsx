"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useRef } from "react";
import MagicWords from "src/components/magic-words";
import { type HomeComment } from "src/features/home";
import useOnScreen from "src/hooks/use-on-screen";

import { useLang, LANGUAGES } from "src/lib/i18n";
import { useDotButton } from "./embla-carousel-dot-buttons";

function CommentCardWithMobile({
  content,
  imageUrl,
  imageCircle,
  type,
  name,
  index,
  selected,
}: {
  content?: string;
  imageUrl?: string;
  imageCircle?: boolean;
  type?: string;
  name?: string;
  index: number;
  selected: boolean;
}) {
  return (
    <div className="embla_slide min-w-0 flex-none" key={index}>
      <div className={selected ? "pt-[0.6em]" : ""}>
        <div
          className={`m-2 flex h-[15em] w-[14.3em] flex-col items-center justify-between rounded-2xl bg-[#F5F6F8] px-[1.3em] pb-[1.2em] pt-[1.6em] ${selected ? "" : "opacity-50"}`}
        >
          <div className="w-full">
            <Image
              alt="quote"
              className="mb-[0.6em] h-[1em] w-[1.4em]"
              height={20}
              src="/assets/comment/quote.svg"
              width={28}
            />
            <p className="text-[1.1em] leading-[1.6em] text-[#2D2B31]">
              {content}
            </p>
          </div>
          <div className="flex w-full flex-row items-center justify-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- 历史遗留问题，暂时忽略 */}
            <img
              alt="avatar"
              className={`h-[1.25em] ${imageCircle ? "rounded-full" : ""} mr-[0.3em]`}
              src={imageUrl}
            />
            <div className="text-black">
              <p className="text-[0.4em]">{type}</p>
              <p className="text-[0.6em]">{name}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface HomeCommentMobileProps {
  comments?: HomeComment[];
}

export function HomeCommentMobile({ comments }: HomeCommentMobileProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center" },
    [Autoplay({ playOnInit: true, delay: 3000 })],
  );
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible] = useOnScreen(ref);
  const { selectedIndex, scrollSnaps } = useDotButton(emblaApi);
  const lang = useLang();

  return (
    <div className="custom-em customMobile:block hidden">
      <div className="flex h-[60vh] flex-col items-center justify-start overflow-hidden bg-white">
        <div className="mb-[1.5em] text-center font-bold">
          {lang === LANGUAGES.EN ? (
            <>
              <MagicWords
                delay={0.05}
                fontSize={1.2}
                fromColor="black"
                lineHeight={1.5}
                text="Join millions to"
                unit="em"
              />
              <MagicWords
                delay={0.05}
                fontSize={1.2}
                fromColor="black"
                lineHeight={1.5}
                text="experience more fun"
                totalDelay={0.85}
                unit="em"
              />
            </>
          ) : (
            <div className="flex items-center justify-center" ref={ref}>
              <MagicWords
                delay={0.05}
                fontSize={30}
                fromColor="black"
                lineHeight={40}
                text="不同的"
              />
              {visible ? (
                <div
                  className="animate__animated animate__fadeInUp h-[56px] w-[64px] shrink-0"
                  style={{ animationDelay: "0.2s" }}
                >
                  <Image
                    alt="smile"
                    className="size-full"
                    height={56}
                    src="/assets/smile-2.svg"
                    width={64}
                  />
                </div>
              ) : null}

              <MagicWords
                delay={0.25}
                fontSize={30}
                fromColor="black"
                lineHeight={40}
                text=",一致的"
              />
              {visible ? (
                <div
                  className="animate__animated animate__fadeInUp h-[75px] w-[74px] shrink-0"
                  style={{ animationDelay: "0.45s" }}
                >
                  <Image
                    alt="smile"
                    className="size-full"
                    height={75}
                    src="/assets/smile-3.svg"
                    width={74}
                  />
                </div>
              ) : null}
            </div>
          )}
        </div>

        <section className="embla w-full">
          <div className="embla__viewport overflow-hidden" ref={emblaRef}>
            <div
              className={`embla__container flex w-full ${lang === LANGUAGES.EN ? "font-poppins" : "font-noto"}`}
            >
              {comments
                ? comments.map((item, index) =>
                    // const userTitle = dict[`Home comment banner user type ${item.type}`];
                    CommentCardWithMobile({
                      type: item.type,
                      name: item.name,
                      content: item.content,
                      imageUrl: item.imageUrl,
                      imageCircle: item.imageCircle,
                      index,
                      selected: index === selectedIndex,
                    }),
                  )
                : null}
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
    </div>
  );
}
