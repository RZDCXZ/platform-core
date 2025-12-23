"use client";
import { t } from "@lingui/core/macro";
import dynamic from "next/dynamic";
import Image from "next/image";
import { CSSProperties, ReactNode, useEffect, useState } from "react";
import { NextButton, PrevButton } from "src/components/carousel";
import { MOBILE_MAX_WIDTH } from "src/config";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { cn } from "src/lib/utils";
import "./animate.css";
import { carouselData, nextButtonSvg, prevButtonSvg } from "./assets";

import { useCharacterContext } from "./character-context";
import {
  calcArtFontOpacity,
  calcCocomateOpacity,
  calcImageOpacity,
} from "./helpers";

const MagicWords = dynamic(() => import("src/components/magic-words"), {
  ssr: false,
});

function renderCarousel({
  toySrc,
  toyAlt,
  index,
  progress,
}: {
  toySrc: string;
  toyAlt: string;
  wordSrc: string;
  wordAlt: string;
  index: number;
  progress: number;
}): ReactNode {
  const imageOpacity = calcImageOpacity(index, progress);

  return (
    <div className="relative h-full flex-[0_0_100%]" key={index}>
      <div
        className={cn(
          "absolute left-1/2 top-0 size-[calc(var(--banner-scale)_*_508px)] -translate-x-1/2",
        )}
        style={{ opacity: imageOpacity }}
      >
        <Image src={toySrc} alt={toyAlt} fill draggable={false} />
      </div>
    </div>
  );
}

export function CharacterDesktop() {
  const {
    scale,
    emblaRef,
    selectedIndex,
    handleClickNext,
    handleClickPrev,
    handleClickDot,
    screenWidth,
    handleInteractive,
    scrollProgress,
  } = useCharacterContext();
  const lang = useLang();
  /*
   * 关于下面5行代码的解释
   * 由于 embla 加载的慢, 所以当 embla 加载完毕后,页面会有一个突然的抖动, 这是 embla 加载后突然跳至轮播初始位置导致的.
   * 那么,解决思路就是当 embla 未准备好,这个 banner 就不进行渲染, 所以需要做三件事:
   * 1. 放弃 SSR, 不进行服务端渲染, if (typeof window === "undefined") return null; 这样已经做到了;
   * 2. MagicWords 组件需要动态加载, 否则有水合报错;
   * 3. 用一个状态来阻止预渲染, 否则也会有水合报错.
   */
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const artFontOpacity = calcArtFontOpacity(selectedIndex, scrollProgress);

  if (typeof window === "undefined" || !mounted) return null;

  return (
    <div
      className="hidden h-[calc(var(--banner-scale)_*_950px)] w-full items-center justify-center overflow-hidden bg-white text-black sm:flex"
      style={
        {
          "--banner-scale": scale !== undefined && scale < 1 ? scale : 1,
          "--init-dot-size": "12px",
        } as CSSProperties
      }
      onMouseMove={handleInteractive}
    >
      <div className="flex size-full flex-col items-center justify-center gap-[calc(var(--banner-scale)_*_42px)] py-[calc(var(--banner-scale)_*_120px)]">
        <div className="flex shrink-0 flex-col items-center justify-center gap-[calc(var(--banner-scale)_*_16px)]">
          <MagicWords
            className="flex w-full items-center justify-center font-bold"
            delay={0.05}
            fontSize={54 * (scale || 1)}
            fromColor="black"
            lineHeight={66 * (scale || 1)}
            text={t`一机解锁 多重角色宇宙`}
            fontFamily="Noto Sans S Chinese"
          />
          <div className="mb-[min(3.96vw,76px)] text-center text-[min(1.25vw,24px)] font-light leading-[1.75] text-black">
            {t`一台 CocoMate，也是一把通往多元 IP 宇宙的万能钥匙`}
          </div>
        </div>
        <div className="relative w-full grow">
          <div
            className="relative z-20 size-full"
            ref={
              screenWidth && screenWidth > MOBILE_MAX_WIDTH
                ? emblaRef
                : undefined
            }
          >
            <div className="flex size-full touch-pan-y touch-pinch-zoom">
              {carouselData.map((item, index) =>
                renderCarousel({
                  ...item,
                  index,
                  progress: scrollProgress,
                }),
              )}
            </div>
          </div>
          <div
            className="absolute left-1/2 top-[27.59%] z-30 h-[calc(var(--banner-scale)_*_389.78px)] w-[calc(var(--banner-scale)_*_254.24px)] -translate-x-1/2"
            style={{
              opacity: calcCocomateOpacity(scrollProgress),
              transform: "translateX(-50%) scale(0.7)",
            }}
          >
            <Image
              src="/assets/product/coco-mate.png"
              alt="coco-mate"
              fill
              draggable={false}
            />
          </div>
          <div
            className={cn(
              "absolute left-1/2 top-[34.84%] z-10 h-[calc(var(--banner-scale)_*_200px)] w-[calc(var(--banner-scale)_*_786.77px)] -translate-x-1/2",
            )}
            style={{ opacity: artFontOpacity }}
          >
            <Image
              src={
                lang === LANGUAGES.EN
                  ? carouselData[selectedIndex].wordSrcEn
                  : carouselData[selectedIndex].wordSrc
              }
              alt={carouselData[selectedIndex].wordAlt}
              fill
              draggable={false}
            />
          </div>
          <PrevButton
            onClick={handleClickPrev}
            disabled={false}
            className={cn("absolute left-[22%] top-1/2 z-50 -translate-y-1/2")}
            style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
            svg={prevButtonSvg}
          />
          <NextButton
            onClick={handleClickNext}
            disabled={false}
            className={cn("absolute right-[22%] top-1/2 z-50 -translate-y-1/2")}
            style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
            svg={nextButtonSvg}
          />
          <div className="absolute left-1/2 top-[110%] flex -translate-x-1/2 items-center justify-center gap-[calc(var(--banner-scale)_*_6px)]">
            {carouselData.map((_, index) => (
              <button
                key={index}
                className={cn(
                  "size-[calc(var(--banner-scale)_*_var(--init-dot-size))] rounded-full bg-[#D0D0D1]",
                  {
                    "zoom-in": selectedIndex === index,
                    "zoom-out": selectedIndex !== index,
                  },
                )}
                onClick={() => {
                  handleClickDot(index);
                }}
              ></button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
