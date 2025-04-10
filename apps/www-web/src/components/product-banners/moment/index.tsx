"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";

export function ProductMoment({ dict, lang }: { dict: any; lang: string }) {
  const { scale } = useWindowSizeContext();
  const { setIsShow } = useShopDialog();
  const [bannerHeight, setBannerHeight] = useState(870);

  useEffect(() => {
    setBannerHeight(870 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customMobile:hidden flex items-end justify-center w-full relative bg-[url('/assets/product-moment/bg.svg')] bg-no-repeat bg-center bg-cover group overflow-hidden"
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
        className="w-full h-full flex justify-center items-center"
        style={{ scale, transformOrigin: "bottom center" }}
      >
        <div
          className={`flex flex-col w-[1616px] flex-shrink-0 h-full justify-end items-start ${lang === "zh" ? "h-[270px]" : "h-[310px]"}`}
        >
          {lang === "en" ? (
            <>
              <div className=" text-black">
                <MagicWords
                  className="w-full flex justify-start items-center font-bold"
                  delay={0.05}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="Sharing"
                />
                <MagicWords
                  className="w-full flex justify-start items-center -mt-6"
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
                  className="w-full flex justify-start items-center font-bold"
                  delay={0.05}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="Moments"
                  totalDelay={1.1}
                />
              </div>
              <pre className="text-[24px]  font-light font-poppins text-black">
                {dict["Product Moment desc"]}
              </pre>
            </>
          ) : (
            <>
              <div className=" text-black">
                <MagicWords
                  className="w-full flex justify-start items-center font-bold"
                  delay={0.05}
                  fontSize={54}
                  fromColor="black"
                  lineHeight={66}
                  text="拥有共同的记忆"
                />
                <div className="flex items-center justify-flex-start">
                  <MagicWords
                    className="flex justify-start items-center font-bold"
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
                      className=" flex justify-start items-center font-normal "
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
              <pre className="text-[16px] font-light font-poppins text-black">
                {dict["Product Moment desc"]}
              </pre>
            </>
          )}
          <div className="h-[120px] flex-shrink-0" />
        </div>
      </div>

      {/* <Link href="https://shops.haivivi.com/">
        <div className="absolute z-20 left-[50%] top-[45%] translate-x-[480px] translate-y-[150px] hidden group-hover:flex flex-col items-center justify-center bg-[#2D2B31] w-[80px] h-[80px] rounded-full cursor-pointer">
          <span className="w-[40px] text-center font-poppins font-normal text-[14px] leading-[16px] text-white">
            {dict['SHOP']}
          </span>
          <span className="w-[40px] text-center font-poppins font-normal text-[14px] leading-[16px] text-white">
            {dict['NOW']}
          </span>
        </div>
      </Link> */}
    </div>
  );
}

export function ProductMomentMobile({ lang }: { dict: any; lang: string }) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(670);
  useEffect(() => {
    setBannerHeight(670 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customDesktop:hidden w-full overflow-hidden bg-[url('/assets/product-moment-mobile-banner-bg.png')] bg-cover bg-bottom bg-no-repeat"
      style={{ height: bannerHeight }}
    >
      <div
        className={`w-full h-full flex flex-col justify-start items-center font-normal text-black ${lang === "en" ? "text-[13px] leading-[18px] font-light" : "text-base leading-6"}`}
        style={{ scale, transformOrigin: "top" }}
      >
        {lang === "en" ? (
          <>
            <div className="h-12 flex-shrink-0" />
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={40}
              text="Sharing"
            />
            <div className="w-full flex justify-center items-end -mt-4">
              <MagicWords
                className="flex justify-center items-center -mb-1"
                delay={0.05}
                displayType="block"
                fontFamily="Caveat"
                fontSize={44}
                lineHeight={56}
                text="Unforgettable"
                totalDelay={0.4}
              />
              <div className="w-3 flex-shrink-0" />
              <MagicWords
                className="flex justify-center items-center font-bold"
                delay={0.05}
                fontSize={24}
                fromColor="black"
                lineHeight={40}
                text="Moments"
                totalDelay={1.1}
              />
            </div>
            <div>Each of your doll friends s equipped</div>
            <div>with long-term bionic memory capabilities,</div>
            <div>enabling them to remember your name,</div>
            <div>preferences,and every little detail of your interactions.</div>
          </>
        ) : (
          <>
            <div className="h-12 flex-shrink-0" />
            <MagicWords
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="拥有共同的记忆"
            />
            <div className="w-full flex justify-center items-end mt-1 mb-2">
              <MagicWords
                className="flex justify-center items-center font-bold"
                delay={0.05}
                fontSize={30}
                fromColor="black"
                lineHeight={40}
                text="一同创造"
                totalDelay={0.4}
              />
              <div className="w-1 flex-shrink-0" />
              <MagicWords
                className="flex justify-center items-center -mb-2"
                delay={0.05}
                displayType="linear"
                fontFamily="Muyao"
                fontSize={50}
                lineHeight={50}
                marginX="-6"
                text="美好的回忆"
                totalDelay={0.65}
              />
            </div>
            <div>你的每个玩偶朋友，都拥有长期的仿生记忆能力</div>
            <div>记得你的名字与喜好，和你们之间的点点滴滴</div>
          </>
        )}
      </div>
    </div>
  );
}
