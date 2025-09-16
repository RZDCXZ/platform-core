"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useRef } from "react";
import MagicWords from "src/components/magic-words";
import { useShopDialog } from "src/contexts";
import { HomeFeature } from "src/features/home";
import useOnScreen from "src/hooks/use-on-screen";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { HomeFeatureMobile } from "../feature";

interface HomeIntroductoryMobileProps {
  feature?: HomeFeature;
}

export function HomeIntroductoryMobile({
  feature,
}: HomeIntroductoryMobileProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [see] = useOnScreen(ref);
  const { setIsShow } = useShopDialog();
  const lang = useLang();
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
              {lang === LANGUAGES.EN ? (
                <>
                  <MagicWords
                    className="flex items-center justify-center font-medium"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="Utilizing advanced"
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
                    delay={0.02}
                    fontSize={1}
                    fromColor="black"
                    lineHeight={2}
                    showOnce
                    text="BubblePal 不仅是一个玩具挂件,"
                    unit="em"
                  />
                  <MagicWords
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
                    className="flex items-center justify-center font-medium"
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
              {lang === LANGUAGES.EN ? (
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
        <HomeFeatureMobile imageUrls={feature?.imageMobileUrls} />
      </div>
    </div>
  );
}
