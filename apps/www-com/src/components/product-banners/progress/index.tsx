"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

export function ProductProgress({ dict, lang }: { dict: any; lang: string }) {
  const { scale } = useWindowSizeContext();

  const [bannerHeight, setBannerHeight] = useState(800);

  useEffect(() => {
    setBannerHeight(800 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customMobile:hidden w-full bg-white text-black text-center font-semibold overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full flex flex-col justify-start items-center"
        style={{ scale, transformOrigin: "top" }}
      >
        {lang === "en" ? (
          <>
            <div className="h-[95px] flex-shrink-0" />

            <div className="flex flex-col items-center justify-center text-[24px] ">
              <MagicWords
                fontSize={60}
                fromColor="black"
                lineHeight={66}
                text="Updates on"
              />
              <MagicWords
                fontSize={60}
                fromColor="black"
                lineHeight={66}
                text="your child's progress"
                totalDelay={0.22}
              />
            </div>

            <div className="h-[50px] flex-shrink-0" />
          </>
        ) : (
          <>
            <div className="h-[80px] flex-shrink-0" />

            <MagicWords
              delay={0.05}
              fontSize={60}
              fromColor="black"
              lineHeight={66}
              text="关注每一步成长"
            />
            <div className="h-[32px] flex-shrink-0" />
          </>
        )}
        <Image
          alt="progress-image"
          height={300}
          src="/assets/product-progress/image.svg"
          width={940}
        />
        <div className="h-[30px] min-h-[16px]" />
        <div className="flex items-center justify-center">
          <div className="w-[460px] h-[128px] pl-[140px] relative bg-[url('/assets/product-progress/bottom-left.svg')] bg-no-repeat bg-center bg-cover">
            {lang === "en" ? (
              <pre className="h-full flex flex-col justify-center items-start text-left text-[16px] leading-[20px] font-light font-poppins text-black">
                {dict["Product Progress desc 1"]}
              </pre>
            ) : (
              <pre className="h-full flex flex-col justify-center items-start text-left text-[16px] font-normal font-poppins text-black">
                {dict["Product Progress desc 1"]}
              </pre>
            )}
          </div>
          <div className="ml-[20px] pl-[140px] w-[460px] h-[128px] relative bg-[url('/assets/product-progress/bottom-right.svg')] bg-no-repeat bg-center bg-cover">
            {lang === "en" ? (
              <pre className="h-full flex flex-col justify-center items-start text-left text-[16px] leading-[20px] font-light font-poppins text-black">
                {dict["Product Progress desc 2"]}
              </pre>
            ) : (
              <pre className=" h-full flex flex-col justify-center items-start text-left text-[16px] font-normal font-poppins text-black">
                {dict["Product Progress desc 2"]}
              </pre>
            )}
          </div>
        </div>
        <div className="h-[100px]" />
      </div>
    </div>
  );
}

export function ProductProgressMobile({ lang }: { dict: any; lang: string }) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(712);
  useEffect(() => {
    setBannerHeight(712 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full flex flex-col justify-start items-center"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-16 flex-shrink-0" />
        {lang === "en" ? (
          <>
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="Updates on"
            />
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="your child's progress"
              totalDelay={0.55}
            />
          </>
        ) : (
          <MagicWords
            delay={0.05}
            fontSize={30}
            fromColor="black"
            lineHeight={40}
            text="关注每一步成长"
          />
        )}

        <div className="h-6 flex-shrink-0" />
        <div
          className={`w-[380px] h-[560px] bg-[url('/assets/product-progress-mobile-banner-bg.png')] bg-cover bg-center bg-no-repeat flex flex-col justify-end items-center space-y-6 pb-9 rounded-[20px] flex-shrink-0 ${lang === "en" ? "text-[11px] leading-[16px]" : "text-[12px] leading-[18px]"}`}
        >
          <div className="w-full h-[56px] text-white flex justify-start items-center font-light px-8 ">
            <Image
              alt="apple"
              className="w-[56px] h-[56px]"
              height={56}
              src="/assets/product-progress/apple.svg/"
              width={56}
            />
            <div className="w-4 flex-shrink-0" />
            {lang === "zh" ? (
              <div>
                <div>通过应用程序</div>
                <div>可以看到孩子的成长报告与成就勋章</div>
              </div>
            ) : (
              <div>
                <div>{`Parents can track child's growth progress`}</div>
                <div>and view their achievement medals,</div>
                <div>celebrating every milestone along the way.</div>
              </div>
            )}
          </div>
          <div className="w-full h-[56px] text-white flex justify-start items-center font-light px-8 ">
            <Image
              alt="apple"
              className="w-[56px] h-[56px]"
              height={56}
              src="/assets/product-progress/smile.svg/"
              width={56}
            />
            <div className="w-4 flex-shrink-0" />
            {lang === "zh" ? (
              <div>
                <div>实时的情绪“晴雨表”</div>
                <div>当发生紧急事态时监护者可以及时发掘干预</div>
              </div>
            ) : (
              <div>
                <div>Real-time emotional barometer guardians</div>
                <div>can detect emergencies as they happen,</div>
                <div>ensuring immediate response and</div>
                <div>notification.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
