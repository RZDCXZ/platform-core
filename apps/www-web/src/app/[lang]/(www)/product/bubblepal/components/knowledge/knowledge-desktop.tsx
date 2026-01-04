"use client";

import { t } from "@lingui/core/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductKnowledge() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const { setIsShow } = useShopDialog();
  const [bannerHeight, setBannerHeight] = useState(870);

  useEffect(() => {
    setBannerHeight(870 * (scale || 1));
  }, [scale]);
  return (
    <div className="w-full">
      <div
        className="customMobile:hidden group relative w-full overflow-hidden bg-[url('/assets/product-knowledge-banner-bg.svg')] bg-cover bg-top bg-no-repeat"
        style={{ height: bannerHeight }}
      >
        <div className="absolute left-0 top-0 z-10 size-full">
          <MouseMoveImageContainer
            onClick={() => {
              setIsShow(true);
            }}
          >
            <Image
              alt="Shop Now"
              className="z-30 cursor-pointer"
              height={120}
              src={
                lang === LANGUAGES.EN
                  ? "/assets/shop-now-en.svg"
                  : "/assets/shop-now-zh.svg"
              }
              width={120}
            />
          </MouseMoveImageContainer>
        </div>
        <div
          className="flex size-full flex-col items-center justify-end"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "bottom center",
          }}
        >
          <div
            className={`flex w-[1616px] flex-col ${lang === LANGUAGES.ZH ? "h-[279px]" : "h-[310px]"}`}
          >
            {lang === LANGUAGES.ZH ? (
              <div>
                <MagicWords
                  className="flex w-full items-center justify-start font-normal"
                  delay={0.1}
                  displayType="linear"
                  endColor="#EC655C"
                  fontFamily="Muyao"
                  fontSize={105}
                  lineHeight={120}
                  marginX="-12"
                  text="尽情去探 索"
                />
                <MagicWords
                  className="flex items-center justify-start font-bold"
                  delay={0.1}
                  fontSize={54}
                  fromColor="white"
                  lineHeight={66}
                  text="你对这个世界的好奇"
                  totalDelay={0.6}
                />
              </div>
            ) : (
              <div>
                <MagicWords
                  className="-mt-6 flex w-full items-center justify-start"
                  delay={0.05}
                  displayType="block"
                  endColor="#ff3c00"
                  fontFamily="caveat"
                  fontSize={150}
                  lineHeight={150}
                  text="Curiosity"
                />
                {/* <span className="font-bold text-[50px] leading-[54px]">to infinity and beyond!</span> */}
                <MagicWords
                  className="flex items-center justify-start font-bold"
                  delay={0.05}
                  fontSize={60}
                  fromColor="white"
                  lineHeight={66}
                  text="to infinity and beyond!"
                  totalDelay={0.5}
                />
              </div>
            )}
            {lang === LANGUAGES.ZH ? (
              <span className="font-poppins mt-[17px] text-2xl font-light leading-9 text-white">
                {t`Product Knowledge desc`}
              </span>
            ) : (
              <pre className="font-poppins mt-[17px] text-2xl font-light leading-9 text-white">
                {t`Product Knowledge desc`}
              </pre>
            )}
          </div>
          <div className="h-[120px]" />
        </div>
      </div>
    </div>
  );
}
