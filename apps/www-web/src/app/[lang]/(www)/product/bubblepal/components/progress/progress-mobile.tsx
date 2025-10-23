"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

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
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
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
