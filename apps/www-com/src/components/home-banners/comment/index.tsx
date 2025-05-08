/* eslint-disable @typescript-eslint/no-unnecessary-condition -- 历史遗留问题 */
"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import useOnScreen from "src/hooks/use-on-screen";

import {
  NextButton,
  PrevButton,
  usePrevNextButtons,
} from "./embla-carousel-arrow-buttons";
import { useDotButton } from "./embla-carousel-dot-buttons";

import type { HomeComment } from "src/features/pms";

const getCardData = (lang: string) => {
  const cardData = {
    en: [
      {
        type: "Parents",
        name: "Jennifer Thompson",
        content:
          "BubblePal has created a talking, soulful toy that can accompany children as they grow up.",
        imageUrl: "/assets/home-comment/avatar-1.png",
        imageCircle: true,
      },
      {
        type: "Parents",
        name: "Yamada Rieko",
        content: 'Children will surely want to have a "Doraemon" of their own.',
        imageUrl: "/assets/home-comment/avatar-2.png",
        imageCircle: true,
      },
      {
        type: "Parents",
        name: "Christopher Brown",
        content:
          "Through artificial intelligence, BubblePal makes children's growth more loving!",
        imageUrl: "/assets/home-comment/avatar-3.png",
        imageCircle: true,
      },
      {
        type: "User",
        name: "Christopher Brown",
        content:
          "Inspiring children with leveraging AI to encourage their ideas is a great idea, right?",
        imageUrl: "/assets/home-comment/avatar-4.png",
        imageCircle: true,
      },
      {
        type: "User",
        name: "Emma Walter",
        content: "Right now Bubblepal is my best friend！",
        imageUrl: "/assets/home-comment/avatar-5.png",
        imageCircle: true,
      },
      {
        type: "Parents",
        name: "Seamus O'Connor",
        content: "They go far from beyond play.",
        imageUrl: "/assets/home-comment/avatar-6.png",
        imageCircle: true,
      },
    ],
    zh: [
      {
        type: "Media",
        name: "多知网",
        content:
          "BubblePal 打造了一个会说话，有灵魂的玩具，能更好的陪伴孩子快乐成长。",
        imageUrl: "/assets/home-comment/avatar-zh-1.png",
        imageCircle: false,
      },
      {
        type: "Media",
        name: "CGTN",
        content: "通过人工智能，BubblePal 让儿童的成长更有爱！",
        imageUrl: "/assets/home-comment/avatar-zh-2.png",
        imageCircle: false,
      },
      {
        type: "Media",
        name: "新浪财经",
        content:
          "这款产品是儿童玩具产品的颠覆性变革，Haivivi 或有望成长为中国 AI 玩具行业的明日之星。",
        imageUrl: "/assets/home-comment/avatar-zh-3.png",
        imageCircle: false,
      },
      {
        type: "Media",
        name: "极客公园",
        content:
          "BubblePal 基于 AI 大模型技术的深度应用，将被赋予启迪孩子智趣成长和情感陪伴的使命。",
        imageUrl: "/assets/home-comment/avatar-zh-4.png",
        imageCircle: false,
      },
      {
        type: "SelfMedia",
        name: "小树熊的世界",
        content:
          "在 AI 时代，让孩子提前接触这一点颠覆式技术，并借 AI 之力去启迪和回应孩子的奇思妙想，何乐而不为？",
        imageUrl: "/assets/home-comment/avatar-zh-5.png",
        imageCircle: true,
      },
      {
        type: "SelfMedia",
        name: "极客时间线",
        content: "相信孩子一定也会想拥有一个这样的“哆啦A梦”！",
        imageUrl: "/assets/home-comment/avatar-zh-6.png",
        imageCircle: true,
      },
    ],
  };
  return cardData[lang === "zh" ? "zh" : "en"];
};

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

export function HomeCommentWithWeb({
  lang,
  comments,
}: {
  lang: string;
  comments?: HomeComment[];
}) {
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

  if (!comments?.length) {
    // eslint-disable-next-line no-param-reassign -- 历史遗留问题，暂不处理
    comments = getCardData(lang);
  }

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
          {lang === "en" ? (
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

        <section className="embla w-full">
          <div className="embla__viewport" ref={emblaRef}>
            <div
              className={`embla__container flex w-full ${lang === "en" ? "font-poppins" : "font-noto"}`}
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

          <div className="embla__controls">
            <div className="embla__buttons flex w-full justify-center">
              <div className="mx-[15px] flex w-[429px] justify-center" />
              <div className="mx-[15px] flex w-[429px] justify-center" />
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

export function HomeCommentWithMobile({
  lang,
  comments,
}: {
  lang: string;
  comments?: HomeComment[];
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center" },
    [Autoplay({ playOnInit: true, delay: 3000 })],
  );
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible] = useOnScreen(ref);
  const { selectedIndex, scrollSnaps } = useDotButton(emblaApi);
  if (!comments?.length) {
    // eslint-disable-next-line no-param-reassign -- 历史遗留问题，暂时忽略
    comments = getCardData(lang);
  }
  return (
    <div className="custom-em customMobile:block hidden">
      <div className="flex h-[60vh] flex-col items-center justify-start overflow-hidden bg-white">
        <div className="mb-[1.5em] text-center font-bold">
          {lang === "en" ? (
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
              className={`embla__container flex w-full ${lang === "en" ? "font-poppins" : "font-noto"}`}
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
