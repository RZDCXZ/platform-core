"use client";

import { useEffect, useState } from "react";

import { t } from "@lingui/macro";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { useDotButton } from "../comment/embla-carousel-dot-buttons";

interface HomeFeatureWithWebProps {
  lang: string;
  imageUrls?: string[];
}

function Context({
  context,
  lang = "en",
  hover,
}: {
  context: string;
  lang: string;
  hover: boolean;
}) {
  const [displayedText, setDisplayedText] = useState(context);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (currentIndex < context.length && isMoving) {
        setDisplayedText((prevText) => prevText + context[currentIndex]);
        setCurrentIndex((prevIndex) => prevIndex + 1);
      } else {
        clearInterval(interval);
      }
    }, 100); // 每100毫秒显示一个字符

    return () => {
      clearInterval(interval);
    }; // 清除interval以防止内存泄漏
  }, [context, currentIndex, isMoving]);

  useEffect(() => {
    if (hover) {
      setIsMoving(false);
      setDisplayedText("");
      setCurrentIndex(0);
      setIsMoving(true);
    }
  }, [hover]);

  return (
    <div className="w-full h-full">
      <p
        className={`text-[150%] ${lang === "en" ? "italic" : ""} leading-[150%] text-start whitespace-pre-line `}
      >
        {displayedText}
      </p>
    </div>
  );
}

function EinCard({ lang }: { lang: string }) {
  const [isHover, setIsHover] = useState(false);
  return (
    <div
      className="w-full h-full relative "
      onMouseEnter={() => {
        setIsHover(true);
      }}
      onMouseLeave={() => {
        setIsHover(false);
      }}
    >
      <div className="absolute inset-0 bg-[#C9E5FF] z-0 rounded-[20px]" />
      <div className="absolute w-[30%] aspect-square right-[10%] -translate-y-1/2 top-0">
        <Image
          alt="quote"
          className="w-full h-full"
          height={68}
          src="/assets/home-feature/comet.svg"
          width={68}
        />
      </div>
      <div
        className={`absolute z-10 text-[#007FBF] ${lang === "zh" ? "text-[14px] leaing-[18px] w-[56.25%] top-1/2 -translate-y-12 -right-[4%]" : " w-[56.25%] top-1/2 -translate-y-16 right-[8%]"} `}
      >
        <Context
          context={t`黑洞呀，就像一\n个超级吸尘器，\n能够吸入其附近\n的任何东西！`}
          hover={isHover}
          lang={lang}
        />
      </div>
      <div className="absolute bottom-0 -left-[22%] z-10 h-[90%] aspect-[5/4] overflow-hidden">
        <div className="absolute left-0 top-0 w-full h-[140%]">
          <Image
            alt="einstein"
            fill
            src="/assets/home-feature/einstein.gif"
            style={{
              objectFit: "cover",
              objectPosition: "center",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function PeppaCard({ lang }: { lang: string }) {
  const [isHover, setIsHover] = useState(false);
  return (
    <div
      className="w-full h-full relative "
      onMouseEnter={() => {
        setIsHover(true);
      }}
      onMouseLeave={() => {
        setIsHover(false);
      }}
    >
      <div className="absolute inset-0 bg-[#F4DFF7] z-0 rounded-[20px]" />
      <div className="absolute z-10 text-[#A66BAB] w-[56.25%] top-1/2 -translate-y-[72px] left-[12%]">
        <Context
          context={t`嗨，伙伴！\n好久不见你啦，\n让我们\n一起跳进泥坑\n玩游戏吧！`}
          hover={isHover}
          lang={lang}
        />
      </div>
      <div className="absolute bottom-0 -right-[20%] z-10 h-[90%] aspect-[5/4] overflow-hidden">
        <div className="absolute left-0 top-0 w-full h-[140%] transform scale-x-[-1]">
          <Image
            alt="peppapig"
            fill
            src="/assets/home-feature/peppapig.gif"
            style={{
              objectFit: "cover",
              objectPosition: "center",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function HomeFeatureWithWeb({
  lang,
  imageUrls,
}: HomeFeatureWithWebProps) {
  const { scale } = useWindowSizeContext();

  return (
    <div className="hidden customDesktop:block">
      <div className="  h-full w-full overflow-x-hidden">
        <div
          className="w-full h-full flex flex-col justify-start items-center"
          style={{ scale, transformOrigin: "top" }}
        >
          {lang === "en" ? (
            <>
              <MagicWords
                className=" flex justify-center items-center font-bold"
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text="Many unexpected"
              />
              <MagicWords
                className=" flex justify-center items-center font-bold mb-12"
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text="magic features"
                totalDelay={0.9}
              />
            </>
          ) : (
            <MagicWords
              className=" flex justify-center items-center font-bold flex-wrap mb-12"
              delay={0.05}
              fontSize={54}
              fromColor="black"
              lineHeight={66}
              text="更多意想不到的游戏体验"
            />
          )}

          <div className="w-full flex justify-center items-center">
            <div className="w-24" />
            <div className="w-full h-[640px] flex justify-center items-center space-x-6">
              <div className="w-[384px] h-[640px] flex-shrink-0 ">
                <div className="flex flex-col justify-between items-center h-full w-full">
                  <div className="w-[384px] h-[232px]">
                    <EinCard lang={lang} />
                  </div>
                  <div className="w-[384px] h-[384px] rounded-[20px] overflow-hidden group">
                    <Image
                      alt="bg2"
                      className="w-full h-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:cursor-pointer"
                      height={384}
                      src={imageUrls?.[0] || "/assets/video-cover-2.png"}
                      width={384}
                    />
                  </div>
                </div>
              </div>
              <div className="w-[384px] h-[640px] flex-shrink-0 rounded-[20px] overflow-hidden group">
                <Image
                  alt="bg1"
                  className="w-full h-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:cursor-pointer"
                  height={640}
                  src={imageUrls?.[1] || "/assets/video-cover-1.png"}
                  width={384}
                />
              </div>
              <div className="w-[384px] h-[640px] flex-shrink-0  rounded-[20px] overflow-hidden group">
                <Image
                  alt="bg5"
                  className="w-full h-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:cursor-pointer"
                  height={640}
                  src={imageUrls?.[2] || "/assets/video-cover-5.png"}
                  width={384}
                />
              </div>
              <div className="w-[384px] h-[640px] flex-shrink-0 ">
                <div className="flex flex-col justify-between items-center h-full w-full">
                  <div className="w-[384px] h-[384px] rounded-[20px] overflow-hidden group">
                    <Image
                      alt="bg3"
                      className="w-full h-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:cursor-pointer"
                      height={384}
                      src={imageUrls?.[3] || "/assets/video-cover-3.png"}
                      width={384}
                    />
                  </div>
                  <div className="w-[384px] h-[232px] ">
                    <PeppaCard lang={lang} />
                  </div>
                </div>
              </div>
            </div>
            <div className="w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeFeatureWithMobile({
  lang,
  imageUrls,
}: HomeFeatureWithWebProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center" },
    [Autoplay({ playOnInit: true, delay: 3000 })],
  );
  const { selectedIndex, scrollSnaps } = useDotButton(emblaApi);

  return (
    <div className="custom-em hidden customMobile:block h-full w-full relative overflow-hidden">
      <div className="w-full flex flex-col justify-center mb-6">
        {lang === "en" ? (
          <>
            <MagicWords
              className=" flex justify-center items-center font-bold"
              delay={0.05}
              fontSize={1.2}
              fromColor="black"
              lineHeight={1.5}
              text="Many unexpected"
              unit="em"
            />
            <MagicWords
              className=" flex justify-center items-center font-bold"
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
              className=" flex justify-center items-center font-bold flex-wrap"
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="更多意想不到的"
            />
            <MagicWords
              className=" flex justify-center items-center font-bold flex-wrap"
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
            className={`embla__container flex w-full ${lang === "en" ? "font-poppins" : "font-noto"}`}
          >
            <div
              className="w-[18em] h-[21em] relative embla_slide min-w-0 flex-none"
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
              className="w-[18em] h-[21em] relative embla_slide min-w-0 flex-none"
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
              className="w-[18em] h-[21em] relative embla_slide min-w-0 flex-none"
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
              className="w-[18em] h-[21em] relative embla_slide min-w-0 flex-none"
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
                  index === selectedIndex ? " embla__dot--selected" : "",
                )}
                key={index}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
