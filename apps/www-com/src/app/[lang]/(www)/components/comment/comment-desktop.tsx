"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { type HomeComment } from "src/features/home";
import useOnScreen from "src/hooks/use-on-screen";

import { LANGUAGES, useLang } from "src/lib/i18n";
import {
  NextButton,
  PrevButton,
  usePrevNextButtons,
} from "./embla-carousel-arrow-buttons";

function CommentCard({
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
      <div className={selected ? "pt-[18px]" : ""}>
        <div
          className={`m-2 flex h-[450px] w-[429px] flex-col items-center justify-between rounded-2xl bg-[#F5F6F8] px-[39px] pb-[36px] pt-[48px] ${selected ? "" : "opacity-50"}`}
        >
          <div className="w-full">
            <Image
              alt="quote"
              className="mb-[18px] h-[30px] w-[42px]"
              height={20}
              src="/assets/comment/quote.svg"
              width={28}
            />
            <p className="text-[34px] leading-[48px] text-[#2D2B31]">
              {content}
            </p>
          </div>
          <div className="flex w-full flex-row items-center justify-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- 历史遗留问题，暂不处理 */}
            <img
              alt="avatar"
              className={`h-[37.5px] ${imageCircle ? "rounded-full" : ""} mr-[9px]`}
              src={imageUrl}
            />
            <div className="text-black">
              <p className="text-[13px] leading-[18px]">{type}</p>
              <p className="text-[18px] leading-[18px]">{name}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface HomeCommentDesktopProps {
  comments?: HomeComment[];
}

export function HomeCommentDesktop({ comments }: HomeCommentDesktopProps) {
  const lang = useLang();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
  });
  const timeRef = useRef(Date.now());
  const [selectedIndex, setSelectedIndex] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible] = useOnScreen(ref);
  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(900);

  useEffect(() => {
    setBannerHeight(900 * (scale || 1));
  }, [scale]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    });
    const interval = setInterval(() => {
      if (Date.now() - timeRef.current > 3000) {
        onNextButtonClick();
        timeRef.current = Date.now();
      }
    }, 100);
    return () => {
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题，暂不处理
  }, [emblaApi]);

  return (
    <div
      className="custom-em customDesktop:block hidden overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex h-full flex-col items-center justify-start bg-white"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="mb-[45px] max-w-[675px] text-center text-[60px] font-bold leading-[1.3em] text-black">
          {lang === LANGUAGES.EN ? (
            <>
              <MagicWords
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text="Join millions to"
              />
              <MagicWords
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text="experience more fun"
                totalDelay={0.85}
              />
            </>
          ) : (
            <div className="flex items-center justify-center" ref={ref}>
              <MagicWords
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text="不同的"
              />
              {visible ? (
                <div
                  className="animate__animated animate__fadeInUp h-[90px] w-[102px] shrink-0"
                  style={{ animationDelay: "0.2s" }}
                >
                  <Image
                    alt="smile"
                    className="size-full"
                    height={90}
                    src="/assets/smile-2.svg"
                    width={102}
                  />
                </div>
              ) : null}

              <MagicWords
                delay={0.25}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text=",一致的"
              />
              {visible ? (
                <div
                  className="animate__animated animate__fadeInUp h-[120px] w-[118px] shrink-0"
                  style={{ animationDelay: "0.45s" }}
                >
                  <Image
                    alt="smile"
                    className="size-full"
                    height={120}
                    src="/assets/smile-3.svg"
                    width={118}
                  />
                </div>
              ) : null}
            </div>
          )}
        </div>

        <section className="embla flex w-full flex-col items-center">
          <div
            className="embla__viewport max-w-[2000px] overflow-hidden"
            ref={emblaRef}
          >
            <div
              className={`embla__container flex ${lang === LANGUAGES.EN ? "font-poppins" : "font-noto"}`}
            >
              {comments
                ? comments.map((item, index) =>
                    // const userTitle = dict[`Home comment banner user type ${item.type}`];
                    CommentCard({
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

          <div className="embla__controls mt-4">
            <div className="embla__buttons flex w-full justify-center">
              <div className="mx-[15px] flex w-[429px] justify-center">
                <PrevButton
                  disabled={prevBtnDisabled}
                  onClick={() => {
                    onPrevButtonClick();
                    timeRef.current = Date.now();
                  }}
                />
                <div className="w-4" />
                <NextButton
                  disabled={nextBtnDisabled}
                  onClick={() => {
                    onNextButtonClick();
                    timeRef.current = Date.now();
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
