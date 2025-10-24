"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
interface HomeFeatureProps {
  imageUrls?: string[];
}

function Context({ context, hover }: { context: string; hover: boolean }) {
  const lang = useLang();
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
    <div className="size-full">
      <p
        className={`text-[150%] ${lang === LANGUAGES.EN ? "italic" : ""} whitespace-pre-line text-start leading-[150%]`}
      >
        {displayedText}
      </p>
    </div>
  );
}

function EinCard() {
  const lang = useLang();
  const [isHover, setIsHover] = useState(false);
  return (
    <div
      className="relative size-full"
      onMouseEnter={() => {
        setIsHover(true);
      }}
      onMouseLeave={() => {
        setIsHover(false);
      }}
    >
      <div className="absolute inset-0 z-0 rounded-[20px] bg-[#C9E5FF]" />
      <div className="absolute right-[10%] -top-[3%] aspect-square w-[30%] -translate-y-1/2">
        <Image
          alt="quote"
          className="size-full"
          height={68}
          src="/assets/home-feature/comet.svg"
          width={68}
        />
      </div>
      <div
        className={`absolute z-10 text-[#007FBF] ${lang === LANGUAGES.ZH ? "leaing-[18px] -right-[4%] top-1/2 w-[56.25%] -translate-y-12 text-[14px]" : "right-[8%] top-1/2 w-[56.25%] -translate-y-16"} `}
      >
        <Context
          context={t`黑洞呀，就像一\n个超级吸尘器，\n能够吸入其附近\n的任何东西！`}
          hover={isHover}
        />
      </div>
      <div className="aspect-[5/4] absolute -left-[22%] bottom-0 z-10 h-[90%] overflow-hidden">
        <div className="absolute left-0 top-0 h-[147%] w-full">
          <Image
            alt="Example Image"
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

function PeppaCard() {
  const [isHover, setIsHover] = useState(false);
  return (
    <div
      className="relative size-full"
      onMouseEnter={() => {
        setIsHover(true);
      }}
      onMouseLeave={() => {
        setIsHover(false);
      }}
    >
      <div className="absolute inset-0 z-0 rounded-[20px] bg-[#FCF0B9]" />
      <div className="absolute left-[12%] top-1/2 z-10 w-[56.25%] -translate-y-[72px] text-[#AC5F3B]">
        <Context
          context={t`嗨，伙伴！\n好久不见你啦，\n让我们\n一起跳进泥坑\n玩游戏吧！`}
          hover={isHover}
        />
      </div>
      <div className="aspect-[5/4] absolute -right-[20%] bottom-0 z-10 h-[90%] overflow-hidden">
        <div className="absolute left-0 top-0 h-[154%] w-full -scale-x-100">
          <Image
            alt="monkey"
            fill
            src="/assets/home-feature/monkey.gif"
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

export function HomeFeatureDesktop({ imageUrls }: HomeFeatureProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  return (
    <div className="customDesktop:block hidden">
      <div className="size-full overflow-x-hidden">
        <div
          className="flex size-full flex-col items-center justify-start"
          style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
        >
          {lang === LANGUAGES.EN ? (
            <>
              <MagicWords
                className="flex items-center justify-center font-bold"
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text="Many unexpected"
              />
              <MagicWords
                className="mb-12 flex items-center justify-center font-bold"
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
              className="mb-12 flex flex-wrap items-center justify-center font-bold"
              delay={0.05}
              fontSize={54}
              fromColor="black"
              lineHeight={66}
              text="更多意想不到的游戏体验"
            />
          )}

          <div className="flex w-full items-center justify-center">
            <div className="w-24" />
            <div className="flex h-[640px] w-full items-center justify-center space-x-6">
              <div className="h-[640px] w-[384px] shrink-0">
                <div className="flex size-full flex-col items-center justify-between">
                  <div className="h-[232px] w-[384px]">
                    <EinCard />
                  </div>
                  <div className="group size-[384px] overflow-hidden rounded-[20px]">
                    <Image
                      alt="bg2"
                      className="size-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:cursor-pointer"
                      height={384}
                      src={imageUrls?.[0] || "/assets/video-cover-2.png"}
                      width={384}
                    />
                  </div>
                </div>
              </div>
              <div className="group h-[640px] w-[384px] shrink-0 overflow-hidden rounded-[20px]">
                <Image
                  alt="bg1"
                  className="size-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:cursor-pointer"
                  height={640}
                  src={imageUrls?.[1] || "/assets/video-cover-1.png"}
                  width={384}
                />
              </div>
              <div className="group h-[640px] w-[384px] shrink-0 overflow-hidden rounded-[20px]">
                <Image
                  alt="bg5"
                  className="size-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:cursor-pointer"
                  height={640}
                  src={imageUrls?.[2] || "/assets/video-cover-5.png"}
                  width={384}
                />
              </div>
              <div className="h-[640px] w-[384px] shrink-0">
                <div className="flex size-full flex-col items-center justify-between">
                  <div className="group size-[384px] overflow-hidden rounded-[20px]">
                    <Image
                      alt="bg3"
                      className="size-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:cursor-pointer"
                      height={384}
                      src={imageUrls?.[3] || "/assets/video-cover-3.png"}
                      width={384}
                    />
                  </div>
                  <div className="h-[232px] w-[384px]">
                    <PeppaCard />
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
