"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductProgress({ dict }: { dict: any }) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();

  const [bannerHeight, setBannerHeight] = useState(800);

  useEffect(() => {
    setBannerHeight(800 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customMobile:hidden w-full overflow-hidden bg-white text-center font-semibold text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start"
        style={{ scale, transformOrigin: "top" }}
      >
        {lang === LANGUAGES.EN ? (
          <>
            <div className="h-[95px] shrink-0" />

            <div className="flex flex-col items-center justify-center text-[24px]">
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

            <div className="h-[50px] shrink-0" />
          </>
        ) : (
          <>
            <div className="h-[80px] shrink-0" />

            <MagicWords
              delay={0.05}
              fontSize={60}
              fromColor="black"
              lineHeight={66}
              text="关注每一步成长"
            />
            <div className="h-[32px] shrink-0" />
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
          <div className="relative h-[128px] w-[460px] bg-[url('/assets/product-progress/bottom-left.svg')] bg-cover bg-center bg-no-repeat pl-[140px]">
            {lang === LANGUAGES.EN ? (
              <pre className="font-poppins flex h-full flex-col items-start justify-center text-left text-[16px] font-light leading-[20px] text-black">
                {dict["Product Progress desc 1"]}
              </pre>
            ) : (
              <pre className="font-poppins flex h-full flex-col items-start justify-center text-left text-[16px] font-normal text-black">
                {dict["Product Progress desc 1"]}
              </pre>
            )}
          </div>
          <div className="relative ml-[20px] h-[128px] w-[460px] bg-[url('/assets/product-progress/bottom-right.svg')] bg-cover bg-center bg-no-repeat pl-[140px]">
            {lang === LANGUAGES.EN ? (
              <pre className="font-poppins flex h-full flex-col items-start justify-center text-left text-[16px] font-light leading-[20px] text-black">
                {dict["Product Progress desc 2"]}
              </pre>
            ) : (
              <pre className="font-poppins flex h-full flex-col items-start justify-center text-left text-[16px] font-normal text-black">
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

export function ProductProgressMobile() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(712);
  useEffect(() => {
    setBannerHeight(712 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-16 shrink-0" />
        {lang === LANGUAGES.EN ? (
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

        <div className="h-6 shrink-0" />
        <div
          className={`flex h-[560px] w-[380px] shrink-0 flex-col items-center justify-end space-y-6 rounded-[20px] bg-[url('/assets/product-progress-mobile-banner-bg.png')] bg-cover bg-center bg-no-repeat pb-9 ${lang === LANGUAGES.EN ? "text-[11px] leading-[16px]" : "text-[12px] leading-[18px]"}`}
        >
          <div className="flex h-[56px] w-full items-center justify-start px-8 font-light text-white">
            <Image
              alt="apple"
              className="size-[56px]"
              height={56}
              src="/assets/product-progress/apple.svg/"
              width={56}
            />
            <div className="w-4 shrink-0" />
            {lang === LANGUAGES.ZH ? (
              <div>
                <div>通过应用程序</div>
                <div>可以看到孩子的成长报告与成就勋章</div>
              </div>
            ) : (
              <div>
                <div>Parents can track child's growth progress</div>
                <div>and view their achievement medals,</div>
                <div>celebrating every milestone along the way.</div>
              </div>
            )}
          </div>
          <div className="flex h-[56px] w-full items-center justify-start px-8 font-light text-white">
            <Image
              alt="apple"
              className="size-[56px]"
              height={56}
              src="/assets/product-progress/smile.svg/"
              width={56}
            />
            <div className="w-4 shrink-0" />
            {lang === LANGUAGES.ZH ? (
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
