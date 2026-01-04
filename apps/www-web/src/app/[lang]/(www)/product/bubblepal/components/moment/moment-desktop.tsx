"use client";

import { t } from "@lingui/core/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductMomentDesktop() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const { setIsShow } = useShopDialog();
  const [bannerHeight, setBannerHeight] = useState(870);

  useEffect(() => {
    setBannerHeight(870 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customMobile:hidden group relative flex w-full items-end justify-center overflow-hidden bg-[url('/assets/product-moment/bg.svg')] bg-cover bg-center bg-no-repeat"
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
        className="flex size-full items-center justify-center"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "bottom center",
        }}
      >
        <div
          className={`flex h-full w-[1616px] shrink-0 flex-col items-start justify-end ${lang === LANGUAGES.ZH ? "h-[270px]" : "h-[310px]"}`}
        >
          {lang === LANGUAGES.EN ? (
            <>
              <div className="text-black">
                <MagicWords
                  className="flex w-full items-center justify-start font-bold"
                  delay={0.05}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="Sharing"
                />
                <MagicWords
                  className="-mt-6 flex w-full items-center justify-start"
                  delay={0.05}
                  displayType="block"
                  endColor="#ff3c00"
                  fontFamily="caveat"
                  fontSize={150}
                  lineHeight={150}
                  text="Unforgettable"
                  totalDelay={0.4}
                />
                <MagicWords
                  className="flex w-full items-center justify-start font-bold"
                  delay={0.05}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="Moments"
                  totalDelay={1.1}
                />
              </div>
              <pre className="font-poppins text-[24px] font-light text-black">
                {t`Product Moment desc`}
              </pre>
            </>
          ) : (
            <>
              <div className="text-black">
                <MagicWords
                  className="flex w-full items-center justify-start font-bold"
                  delay={0.05}
                  fontSize={54}
                  fromColor="black"
                  lineHeight={66}
                  text="拥有共同的记忆"
                />
                <div className="justify-flex-start flex items-center">
                  <MagicWords
                    className="flex items-center justify-start font-bold"
                    delay={0.05}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={66}
                    text="一同创造"
                    totalDelay={0.45}
                  />
                  <div className="w-2" />
                  <div>
                    <MagicWords
                      className="flex items-center justify-start font-normal"
                      delay={0.05}
                      displayType="linear"
                      endColor="#EC655C"
                      fontFamily="Muyao"
                      fontSize={105}
                      lineHeight={120}
                      marginX="-12"
                      text="美好的回忆"
                      totalDelay={0.7}
                    />
                  </div>
                </div>
              </div>
              <div className="h-4" />
              <pre className="font-poppins text-[16px] font-light text-black">
                {t`Product Moment desc`}
              </pre>
            </>
          )}
          <div className="h-[120px] shrink-0" />
        </div>
      </div>
    </div>
  );
}
