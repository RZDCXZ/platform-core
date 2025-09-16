"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductMoment({ dict }: { dict: any }) {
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
        style={{ scale, transformOrigin: "bottom center" }}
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
                {dict["Product Moment desc"]}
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
                {dict["Product Moment desc"]}
              </pre>
            </>
          )}
          <div className="h-[120px] shrink-0" />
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

export function ProductMomentMobile() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(670);
  useEffect(() => {
    setBannerHeight(670 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden bg-[url('/assets/product-moment-mobile-banner-bg.png')] bg-cover bg-bottom bg-no-repeat"
      style={{ height: bannerHeight }}
    >
      <div
        className={`flex size-full flex-col items-center justify-start font-normal text-black ${lang === LANGUAGES.EN ? "text-[13px] font-light leading-[18px]" : "text-base leading-6"}`}
        style={{ scale, transformOrigin: "top" }}
      >
        {lang === LANGUAGES.EN ? (
          <>
            <div className="h-12 shrink-0" />
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={40}
              text="Sharing"
            />
            <div className="-mt-4 flex w-full items-end justify-center">
              <MagicWords
                className="-mb-1 flex items-center justify-center"
                delay={0.05}
                displayType="block"
                fontFamily="Caveat"
                fontSize={44}
                lineHeight={56}
                text="Unforgettable"
                totalDelay={0.4}
              />
              <div className="w-3 shrink-0" />
              <MagicWords
                className="flex items-center justify-center font-bold"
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
            <div className="h-12 shrink-0" />
            <MagicWords
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="拥有共同的记忆"
            />
            <div className="mb-2 mt-1 flex w-full items-end justify-center">
              <MagicWords
                className="flex items-center justify-center font-bold"
                delay={0.05}
                fontSize={30}
                fromColor="black"
                lineHeight={40}
                text="一同创造"
                totalDelay={0.4}
              />
              <div className="w-1 shrink-0" />
              <MagicWords
                className="-mb-2 flex items-center justify-center"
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
