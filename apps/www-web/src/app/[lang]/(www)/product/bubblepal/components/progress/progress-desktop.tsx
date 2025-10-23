"use client";

import { t } from "@lingui/core/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductProgressDesktop() {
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
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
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
                {t`Product Progress desc 1`}
              </pre>
            ) : (
              <pre className="font-poppins flex h-full flex-col items-start justify-center text-left text-[16px] font-normal text-black">
                {t`Product Progress desc 1`}
              </pre>
            )}
          </div>
          <div className="relative ml-[20px] h-[128px] w-[460px] bg-[url('/assets/product-progress/bottom-right.svg')] bg-cover bg-center bg-no-repeat pl-[140px]">
            {lang === LANGUAGES.EN ? (
              <pre className="font-poppins flex h-full flex-col items-start justify-center text-left text-[16px] font-light leading-[20px] text-black">
                {t`Product Progress desc 2`}
              </pre>
            ) : (
              <pre className="font-poppins flex h-full flex-col items-start justify-center text-left text-[16px] font-normal text-black">
                {t`Product Progress desc 2`}
              </pre>
            )}
          </div>
        </div>
        <div className="h-[100px]" />
      </div>
    </div>
  );
}
