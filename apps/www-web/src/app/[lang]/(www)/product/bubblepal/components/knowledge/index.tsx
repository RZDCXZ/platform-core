"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductKnowledge({ dict }: { dict: any }) {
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
          style={{ scale, transformOrigin: "bottom center" }}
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
                {dict["Product Knowledge desc"]}
              </span>
            ) : (
              <pre className="font-poppins mt-[17px] text-2xl font-light leading-9 text-white">
                {dict["Product Knowledge desc"]}
              </pre>
            )}
          </div>
          <div className="h-[120px]" />
        </div>
      </div>
    </div>
  );
}

export function ProductKnowledgeMobile() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(670);
  useEffect(() => {
    setBannerHeight(670 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden bg-[url('/assets/product-knowledge-mobile-banner-bg.png')] bg-cover bg-center bg-no-repeat"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start text-[13px] font-light leading-[18px] text-white"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-12" />
        {lang === LANGUAGES.EN ? (
          <>
            <MagicWords
              delay={0.05}
              displayType="block"
              fontFamily="Caveat"
              fontSize={70}
              lineHeight={70}
              text="Curiosity"
            />
            <div className="h-1" />
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="white"
              lineHeight={30}
              text="to infinity and beyond!"
              totalDelay={0.5}
            />
            <div className="h-2" />
            <div>Bubblepal can answer all your whys and</div>
            <div>become a &quot;super encyclepedia&quot; around you</div>
          </>
        ) : (
          <>
            <MagicWords
              className="flex items-center justify-center"
              delay={0.05}
              displayType="linear"
              fontFamily="Muyao"
              fontSize={50}
              lineHeight={50}
              marginX="-6"
              text="尽情去探索"
            />
            <MagicWords
              delay={0.05}
              fontSize={30}
              fromColor="white"
              lineHeight={40}
              text="你对这个世界的好奇"
              totalDelay={0.5}
            />
            <div className="h-2" />
            <div>BubblePal 可以解答你所有的为什么，</div>
            <div>做你身边的「超级百科」。</div>
          </>
        )}
      </div>
    </div>
  );
}
