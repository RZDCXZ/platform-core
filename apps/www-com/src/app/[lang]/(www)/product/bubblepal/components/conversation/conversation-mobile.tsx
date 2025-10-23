"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductConversationMobile() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(492);
  useEffect(() => {
    setBannerHeight(492 * (scale || 1));
  }, [scale]);

  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden bg-white text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="relative size-full"
        style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
      >
        <div className="absolute left-1/2 top-1/2 z-0 h-[518px] w-[430px] -translate-x-1/2 -translate-y-1/2 bg-[url('/assets/cloud-3.svg')]" />
        <div
          className="absolute left-1/2 top-1/2 z-20 mt-6 h-[348px] w-[384px] -translate-x-1/2 -translate-y-1/2 bg-[url('/assets/toy-mobile.png')] bg-cover bg-center bg-no-repeat"
          style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
        />

        {lang === LANGUAGES.EN ? (
          <div className="absolute -top-1 left-0 z-10 flex w-full flex-col items-center justify-start">
            <div className="flex size-full items-end justify-center">
              <Image
                alt="magic-wand"
                className="animate__animated animate__fadeInUp -ml-20"
                height={69}
                src="/assets/magic-wand.svg"
                width={116}
              />
              <MagicWords
                className="-ml-8 flex items-center justify-start font-bold"
                delay={0.02}
                fontSize={24}
                fromColor="black"
                lineHeight={30}
                text="Can"
                totalDelay={0.02}
              />
              <MagicWords
                className="-mb-3 ml-1 flex items-center justify-start"
                delay={0.02}
                displayType="block"
                endColor="#ff3c00"
                fontFamily="caveat"
                fontSize={50}
                lineHeight={75}
                text="Magic"
                totalDelay={0.1}
              />
            </div>
            <MagicWords
              className="flex items-center justify-start font-bold"
              delay={0.02}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="make my toys talk?"
              totalDelay={0.22}
            />
          </div>
        ) : (
          <div className="absolute left-0 top-0 z-10 flex w-full flex-col items-center justify-start">
            <div className="-mt-4 flex size-full items-end justify-center">
              <Image
                alt="magic-wand"
                className="animate__animated animate__fadeInUp -ml-12"
                height={69}
                src="/assets/magic-wand.svg"
                width={116}
              />
              <MagicWords
                className="-mb-6 -ml-6 flex items-center justify-start"
                delay={0.05}
                displayType="linear"
                fontFamily="Muyao"
                fontSize={50}
                lineHeight={75}
                marginX="-6"
                text="魔法魔法"
                totalDelay={0.05}
              />
            </div>
            <MagicWords
              className="mt-2 flex items-center justify-start font-bold"
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="能否让玩偶开口说话"
              totalDelay={0.25}
            />
          </div>
        )}
      </div>
    </div>
  );
}
