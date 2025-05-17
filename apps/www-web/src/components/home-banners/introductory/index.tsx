/* eslint-disable tailwindcss/no-unnecessary-arbitrary-value -- 历史遗留问题 */
/* eslint-disable @typescript-eslint/no-unsafe-call -- 历史遗留问题 */
"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";
import useOnScreen from "src/hooks/use-on-screen";

import { HomeFeatureWithMobile, HomeFeatureWithWeb } from "../feature";
import styles from "./introductory.module.css";

import type { HomeFeature } from "src/features/pms";

interface HomeIntroductoryProps {
  lang: string;
  feature?: HomeFeature;
}
export function HomeIntroductory({ lang, feature }: HomeIntroductoryProps) {
  const { scale } = useWindowSizeContext();
  const [lastHeight, setLastHeight] = useState(860);
  const ref = useRef<HTMLDivElement>(null);
  const [see] = useOnScreen(ref);
  const { setIsShow } = useShopDialog();

  useEffect(() => {
    setLastHeight(860 * (scale || 1));
  }, [scale]);

  return (
    <div
      className="customMobile:hidden relative w-full overflow-hidden"
      style={{ height: `calc(100vh + ${lastHeight}px)` }}
    >
      <div
        className="relative h-screen w-full"
        style={{ scale, transformOrigin: "center" }}
      >
        <div
          className="absolute left-1/2 top-0 h-full w-[2880px] -translate-x-1/2"
          ref={ref}
        >
          <div
            className={`absolute z-10 h-[282px] w-[376px] overflow-visible opacity-0 ${see ? "animate__animated animate__fadeInUp" : ""} inset-0`}
            style={
              lang === "en"
                ? {
                    top: "calc(50vh - 400px)",
                    left: "60%",
                  }
                : {
                    top: "calc(50vh - 400px)",
                    left: "63%",
                  }
            }
          >
            <div className="absolute left-0 top-0 z-10 w-[376px]">
              <Image
                alt="bub1"
                className="size-full"
                height={188}
                src="/assets/home-product-bubble-1.svg"
                width={251}
              />
              <MouseMoveImageContainer
                onClick={() => {
                  setIsShow(true);
                }}
              >
                <Image
                  alt={t`立即购买`}
                  className="z-30 cursor-pointer"
                  height={120}
                  src={
                    lang === "en"
                      ? "/assets/shop-now-en.svg"
                      : "/assets/shop-now-zh.svg"
                  }
                  width={120}
                />
              </MouseMoveImageContainer>
            </div>
            <div
              className={`absolute left-0 top-[60px] z-0 h-[991px] w-[922px] opacity-0 ${see ? "animate__animated animate__fadeIn" : ""} `}
              style={{ animationDuration: "5s" }}
            >
              <Image
                alt="bub1bg"
                className="size-full"
                height={660}
                src="/assets/home-product-bubble-1-bg.svg"
                width={401}
              />
            </div>
            <Image
              alt="star1"
              className={`absolute left-[300px] top-[200px] z-20 ${styles.blinking} `}
              height={30}
              src="/assets/star-1.svg"
              width={30}
            />
            <Image
              alt="star1"
              className={`absolute left-[360px] top-[300px] z-20 ${styles.blinking} `}
              height={24}
              src="/assets/star-2.svg"
              style={{ animationDelay: "1s" }}
              width={24}
            />
          </div>
          <div
            className={`absolute z-10 h-[249px] w-[367px] overflow-visible opacity-0 ${see ? "animate__animated animate__fadeInUp" : ""} inset-0`}
            style={
              lang === "en"
                ? {
                    top: "calc(50vh - 150px)",
                    left: "23%",
                  }
                : {
                    top: "calc(50vh - 160px)",
                    left: "24%",
                  }
            }
          >
            <div className="absolute right-0 top-0 z-10 w-[367px]">
              <Image
                alt="bub2"
                className="size-full"
                height={166}
                src="/assets/home-product-bubble-2.svg"
                width={245}
              />
              <MouseMoveImageContainer
                onClick={() => {
                  setIsShow(true);
                }}
              >
                <Image
                  alt={t`立即购买`}
                  className="z-30 cursor-pointer"
                  height={120}
                  src={
                    lang === "en"
                      ? "/assets/shop-now-en.svg"
                      : "/assets/shop-now-zh.svg"
                  }
                  width={120}
                />
              </MouseMoveImageContainer>
            </div>
            <div
              className={`absolute right-[50px] top-[60px] z-0 h-[721px] w-[817px] opacity-0 ${see ? "animate__animated animate__fadeIn" : ""}`}
              style={{ animationDuration: "5s" }}
            >
              <Image
                alt="bub2bg"
                className="size-full"
                height={480}
                src="/assets/home-product-bubble-2-bg.svg"
                width={331}
              />
            </div>
            <Image
              alt="star6"
              className={`absolute right-[300px] top-[220px] z-20 ${styles.blinking}`}
              height={30}
              src="/assets/star-6.svg"
              style={{ animationDelay: "1s" }}
              width={30}
            />
            <Image
              alt="star7"
              className={`absolute right-[420px] top-[210px] z-20 ${styles.blinking}`}
              height={24}
              src="/assets/star-7.svg"
              width={24}
            />
          </div>
          <div
            className={`absolute z-10 h-[636px] w-[606px] overflow-visible opacity-0 ${see ? "animate__animated animate__fadeInUp" : ""} inset-0`}
            style={
              lang === "en"
                ? {
                    top: "calc(50vh - 60px)",
                    left: "53%",
                  }
                : {
                    top: "calc(50vh - 100px)",
                    left: "56%",
                  }
            }
          >
            <div className="absolute left-0 top-0 z-10 h-full w-[606px]">
              <Image
                alt="bub3"
                className="size-full"
                height={424}
                src="/assets/home-product-bubble-3.svg"
                width={404}
              />
              <MouseMoveImageContainer
                onClick={() => {
                  setIsShow(true);
                }}
              >
                <Image
                  alt={t`立即购买`}
                  className="z-30 cursor-pointer"
                  height={120}
                  src={
                    lang === "en"
                      ? "/assets/shop-now-en.svg"
                      : "/assets/shop-now-zh.svg"
                  }
                  width={120}
                />
              </MouseMoveImageContainer>
            </div>
            <div
              className={`absolute left-[120px] top-[330px] z-0 h-[639px] w-[991px] opacity-0 ${see ? "animate__animated animate__fadeIn" : ""}`}
            >
              <Image
                alt="bub3bg"
                className="size-full"
                height={425}
                src="/assets/home-product-bubble-3-bg.svg"
                width={481}
              />
            </div>
            <Image
              alt="star1"
              className={`absolute left-[400px] top-[460px] z-20 ${styles.blinking}`}
              height={30}
              src="/assets/star-3.svg"
              style={{ animationDelay: "1s" }}
              width={30}
            />
            <Image
              alt="star1"
              className={`absolute left-[480px] top-[600px] z-20 ${styles.blinking}`}
              height={24}
              src="/assets/star-4.svg"
              width={24}
            />
            <Image
              alt="star1"
              className={`absolute left-[650px] top-[500px] z-20 ${styles.blinking}`}
              height={24}
              src="/assets/star-5.svg"
              style={{ animationDelay: "1s" }}
              width={24}
            />
          </div>
          <div className="absolute left-1/2 flex h-screen w-full -translate-x-1/2 flex-col items-center justify-center">
            <div>
              {lang === "en" ? (
                <>
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={76}
                    showOnce
                    text="Utilizing advanced"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={76}
                    showOnce
                    text="AI technology,"
                    totalDelay={0.38}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={76}
                    showOnce
                    text="BubblePal listens, learns,"
                    totalDelay={0.68}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={76}
                    showOnce
                    text="and adapts to your"
                    totalDelay={1.2}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={76}
                    showOnce
                    text="unique personality and needs,"
                    totalDelay={1.74}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={76}
                    showOnce
                    text="providing a fully"
                    totalDelay={2.34}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={76}
                    showOnce
                    text="personalized experience"
                    totalDelay={2.7}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={76}
                    showOnce
                    text="for every family."
                    totalDelay={3.18}
                  />
                </>
              ) : (
                <>
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={48}
                    fromColor="black"
                    lineHeight={80}
                    showOnce
                    text="BubblePal 不仅是一个玩具挂件,"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={48}
                    fromColor="black"
                    lineHeight={80}
                    showOnce
                    text="它更是陪伴着你共同成长的魔法伙伴。"
                    totalDelay={0.4}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={48}
                    fromColor="black"
                    lineHeight={80}
                    showOnce
                    text="通过全新的 AIGC 技术,"
                    totalDelay={0.78}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={48}
                    fromColor="black"
                    lineHeight={80}
                    showOnce
                    text="BubblePal 能够让毛绒玩具复活,"
                    totalDelay={1.04}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={48}
                    fromColor="black"
                    lineHeight={80}
                    showOnce
                    text="为你呈现出独一无二的游戏体验,"
                    totalDelay={1.44}
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={48}
                    fromColor="black"
                    lineHeight={80}
                    showOnce
                    text="认真回应每一个奇思妙想。"
                    totalDelay={1.76}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        className="absolute left-0 top-[100vh] z-10 w-full"
        style={{ height: lastHeight }}
      >
        <HomeFeatureWithWeb imageUrls={feature?.imageWebUrls} lang={lang} />
      </div>
    </div>
  );
}

export function HomeIntroductoryWithMobile({
  lang,
  feature,
}: HomeIntroductoryProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [see] = useOnScreen(ref);
  const { setIsShow } = useShopDialog();

  return (
    <div className="custom-em customMobile:block relative hidden h-[170vh] w-full overflow-hidden">
      <div className="relative h-screen w-full">
        <div
          className="absolute left-1/2 top-0 size-full -translate-x-1/2"
          ref={ref}
        >
          <div
            className={`absolute left-[72%] top-[15%] z-10 overflow-visible opacity-0 ${see ? "animate__animated animate__fadeInUp" : ""} inset-0`}
          >
            <div className="absolute top-0 z-10 h-[8em] w-[6.5em]">
              <Image alt="bub1" fill src="/assets/home-product-bubble-1.png" />
            </div>
            <div
              className={`absolute left-0 top-[1em] z-0 h-[20em] w-[16em] opacity-0 ${see ? "animate__animated animate__fadeIn" : ""} `}
              style={{ animationDuration: "5s" }}
            >
              <Image
                alt="bub1bg"
                fill
                src="/assets/home-product-bubble-1-bg.svg"
              />
            </div>
          </div>
          <div
            className={`absolute left-0 top-[40%] z-10 overflow-visible opacity-0 ${see ? "animate__animated animate__fadeInUp" : ""} inset-0`}
          >
            <div className="absolute top-0 z-10 h-[6.8em] w-[5.6em]">
              <Image alt="bub2" fill src="/assets/home-product-bubble-2.png" />
            </div>
            <div
              className={`absolute left-[-54%] z-0 h-[20em] w-[16em] opacity-0 ${see ? "animate__animated animate__fadeIn" : ""}`}
              style={{ animationDuration: "5s" }}
            >
              <Image
                alt="bub2bg"
                fill
                src="/assets/home-product-bubble-2-bg.svg"
              />
            </div>
          </div>
          <div
            className={`absolute left-[55%] top-[45%] z-10 overflow-visible opacity-0 ${see ? "animate__animated animate__fadeInUp" : ""} inset-0`}
          >
            <div className="absolute left-0 top-0 z-10 h-[18em] w-[12em]">
              <Image alt="bub3" fill src="/assets/home-product-bubble-3.png" />
            </div>
            <div
              className={`absolute left-[50%] top-1/4 z-0 h-[20em] w-[16em] opacity-0 ${see ? "animate__animated animate__fadeIn" : ""}`}
            >
              <Image
                alt="bub3bg"
                fill
                src="/assets/home-product-bubble-3-bg.svg"
              />
            </div>
          </div>
          <div className="absolute left-1/2 z-20 flex h-screen w-full -translate-x-1/2 flex-col items-center justify-center">
            <div>
              {lang === "en" ? (
                <>
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="Utilizing advanced"
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="AI technology,"
                    totalDelay={0.38}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="BubblePal listens, learns,"
                    totalDelay={0.68}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="and adapts to your"
                    totalDelay={1.2}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="unique personality and needs,"
                    totalDelay={1.74}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="providing a fully"
                    totalDelay={2.34}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="personalized experience"
                    totalDelay={2.7}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="for every family."
                    totalDelay={3.18}
                    unit="em"
                  />
                </>
              ) : (
                <>
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="BubblePal 不仅是一个玩具挂件,"
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="它更是陪伴着你共同成长的魔法伙伴。"
                    totalDelay={0.4}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="通过全新的 AIGC 技术,"
                    totalDelay={0.78}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="BubblePal 能够让毛绒玩具复活,"
                    totalDelay={1.04}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="为你呈现出独一无二的游戏体验,"
                    totalDelay={1.44}
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-[500]"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="认真回应每一个奇思妙想。"
                    totalDelay={1.76}
                    unit="em"
                  />
                </>
              )}
            </div>
            <div className="h-6" />
            <div className="flex h-[56px] w-32 items-center justify-center rounded-full bg-black">
              {lang === "en" ? (
                <div
                  className="h-[28px] w-[93px]"
                  onClick={() => {
                    setIsShow(true);
                  }}
                >
                  <Image
                    alt={t`立即购买`}
                    className="size-full"
                    height={28}
                    src="/assets/art-fonts-svg/shop-now-en.svg"
                    width={93}
                  />
                </div>
              ) : (
                <div
                  className="h-[30px] w-[80px]"
                  onClick={() => {
                    setIsShow(true);
                  }}
                >
                  <Image
                    alt={t`立即购买`}
                    className="size-full"
                    height={30}
                    src="/assets/art-fonts-svg/shop-now-zh.svg"
                    width={80}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute left-0 top-[100vh] z-10 h-[70vh] w-full">
        <HomeFeatureWithMobile
          imageUrls={feature?.imageMobileUrls}
          lang={lang}
        />
      </div>
    </div>
  );
}
