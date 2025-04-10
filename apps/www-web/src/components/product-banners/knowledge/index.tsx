"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";

export function ProductKnowledge({ dict, lang }: { dict: any; lang: string }) {
  const { scale } = useWindowSizeContext();
  const { setIsShow } = useShopDialog();
  const [bannerHeight, setBannerHeight] = useState(870);

  useEffect(() => {
    setBannerHeight(870 * (scale || 1));
  }, [scale]);
  return (
    <div className="w-full">
      <div
        className=" customMobile:hidden w-full relative bg-[url('/assets/product-knowledge-banner-bg.svg')] bg-no-repeat bg-top bg-cover group overflow-hidden"
        style={{ height: bannerHeight }}
      >
        <div className="w-full h-full absolute top-0 left-0 z-10">
          <MouseMoveImageContainer
            onClick={() => {
              setIsShow(true);
            }}
          >
            <Image
              alt="Shop Now"
              className="z-30 cursor-pointer "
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
          className="w-full h-full flex flex-col items-center justify-end"
          style={{ scale, transformOrigin: "bottom center" }}
        >
          <div
            className={`flex flex-col w-[1616px]  ${lang === "zh" ? "h-[279px]" : " h-[310px]"}`}
          >
            {lang === "zh" ? (
              <div>
                <MagicWords
                  className="w-full flex justify-start items-center font-normal "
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
                  className="flex justify-start items-center font-bold"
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
                  className="w-full flex justify-start items-center -mt-6"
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
                  className="flex justify-start items-center font-bold"
                  delay={0.05}
                  fontSize={60}
                  fromColor="white"
                  lineHeight={66}
                  text="to infinity and beyond!"
                  totalDelay={0.5}
                />
              </div>
            )}
            {lang === "zh" ? (
              <span className="mt-[17px] text-2xl leading-9 font-light font-poppins text-white">
                {dict["Product Knowledge desc"]}
              </span>
            ) : (
              <pre className="mt-[17px] text-2xl leading-9 font-light font-poppins text-white">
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

export function ProductKnowledgeMobile({ lang }: { dict: any; lang: string }) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(670);
  useEffect(() => {
    setBannerHeight(670 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="w-full overflow-hidden bg-[url('/assets/product-knowledge-mobile-banner-bg.png')] bg-no-repeat bg-center bg-cover customDesktop:hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full flex flex-col justify-start items-center text-white font-light text-[13px] leading-[18px]"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-12" />
        {lang === "en" ? (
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
              className="flex justify-center items-center"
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
