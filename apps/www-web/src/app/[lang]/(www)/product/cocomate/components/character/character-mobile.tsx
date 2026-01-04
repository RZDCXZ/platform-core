"use client";
import { t } from "@lingui/macro";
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
          "absolute left-1/2 top-0 size-[calc(var(--banner-scale)_*_268px)] -translate-x-1/2",
        )}
        style={{ opacity: imageOpacity }}
      >
        <Image src={toySrc} alt={toyAlt} fill />
      </div>
    </div>
  );
}

export function CharacterMobile() {
  const {
    scale,
    emblaRef,
    selectedIndex,
    handleClickNext,
    handleClickPrev,
    screenWidth,
    handleClickDot,
    handleInteractive,
    scrollProgress,
  } = useCharacterContext();
  const lang = useLang();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const artFontOpacity = calcArtFontOpacity(selectedIndex, scrollProgress);

  if (typeof window === "undefined" || !mounted) return null;
  return (
    <div
      className="flex h-[calc(var(--banner-scale)_*_606px)] w-full items-center justify-center overflow-hidden bg-white text-black sm:hidden"
      id="cocomate-character"
      style={
        {
          "--banner-scale": scale !== undefined && scale < 1 ? scale : 1,
          "--init-dot-size": "8px",
        } as CSSProperties
      }
      onTouchStart={handleInteractive}
      onTouchMove={handleInteractive}
    >
      <div className="flex size-full flex-col items-center justify-center pt-[calc(var(--banner-scale)_*_64px)]">
        <div className="mb-[calc(var(--banner-scale)_*_32px)] flex shrink-0 flex-col items-center justify-center gap-[calc(var(--banner-scale)_*_8px)]">
          <div className="flex flex-col items-center justify-center">
            <MagicWords
              className="flex w-full items-center justify-center font-bold"
              delay={0.05}
              fontSize={30 * (scale || 1)}
              fromColor="black"
              lineHeight={40 * (scale || 1)}
              text={t`一机解锁`}
              fontFamily="Noto Sans SC"
            />
            <MagicWords
              className="flex w-full items-center justify-center font-bold"
              delay={0.05}
              fontSize={30 * (scale || 1)}
              fromColor="black"
              lineHeight={40 * (scale || 1)}
              text={t`多重角色宇宙`}
              totalDelay={0.2}
              fontFamily="Noto Sans SC"
            />
          </div>
          {lang === LANGUAGES.ZH && (
            <div>
              <div className="text-center text-[min(3.72vw,16px)] font-light leading-normal text-black">
                一台 CocoMate
              </div>
              <div className="text-center text-[min(3.72vw,16px)] font-light leading-normal text-black">
                也是一把通往多元 IP 宇宙的万能钥匙
              </div>
            </div>
          )}
          {lang === LANGUAGES.EN && (
            <div className="text-center text-[min(3.72vw,16px)] font-light leading-normal text-black">
              {t`一台 CocoMate,也是一把通往多元 IP 宇宙的万能钥匙`}
            </div>
          )}
        </div>
        <div className="relative mb-[calc(var(--banner-scale)_*_16px)] w-full grow">
          <div
            className="relative z-20 size-full"
            ref={
              screenWidth && screenWidth <= MOBILE_MAX_WIDTH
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
            className="absolute left-1/2 top-[17.22%] z-30 h-[calc(var(--banner-scale)_*_236.52px)] w-[calc(var(--banner-scale)_*_154.2px)] -translate-x-1/2"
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
              "absolute left-1/2 top-[34.84%] z-10 h-[calc(var(--banner-scale)_*_70px)] w-[calc(var(--banner-scale)_*_275.37px)] -translate-x-1/2",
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
            className={cn(
              "absolute left-[5%] top-[36%] z-40 size-[60px] -translate-y-1/2",
            )}
            style={{
              transform: `scale(${((scale || 1) * 8) / 15})`,
              transformOrigin: "center",
            }}
            svg={prevButtonSvg}
          />
          <NextButton
            onClick={handleClickNext}
            disabled={false}
            className={cn(
              "absolute right-[5%] top-[36%] z-40 size-[60px] -translate-y-1/2",
            )}
            style={{
              transform: `scale(${((scale || 1) * 8) / 15})`,
              transformOrigin: "center",
            }}
            svg={nextButtonSvg}
          />
          <div className="absolute left-1/2 top-[83%] flex -translate-x-1/2 items-center justify-center gap-[calc(var(--banner-scale)_*_6px)]">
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
