"use client";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductSafetyDesktop({ dict }: { dict: any }) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();

  const [bannerHeight, setBannerHeight] = useState(560);

  useEffect(() => {
    setBannerHeight(560 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customMobile:hidden w-full overflow-hidden bg-white text-center font-semibold text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start"
        style={{ scale, transformOrigin: "start" }}
      >
        <div className="flex items-center justify-center">
          <div>
            <Image
              alt="safety-image"
              height={282}
              src="/assets/product-safety/image.svg"
              width={416}
            />
          </div>
          <div className="ml-[80px] flex flex-col items-start justify-center overflow-hidden bg-white text-center font-semibold text-black">
            {lang === LANGUAGES.EN ? (
              <>
                <div>
                  <MagicWords
                    delay={0.05}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text={dict["Product Safety title"]}
                  />
                </div>
                <div>
                  <MagicWords
                    className="-mt-4 flex w-full items-center justify-start"
                    delay={0.05}
                    displayType="block"
                    endColor="#ff3c00"
                    fontFamily="caveat"
                    fontSize={105}
                    lineHeight={150}
                    text="First Priority"
                    totalDelay={0.7}
                  />
                </div>
                <div className="h-4" />
                <pre className="font-poppins flex flex-col items-start justify-center text-left text-[16px] font-light text-black">
                  {dict["Product Safety desc"]}
                </pre>
                <div className="h-2" />
                <Link
                  className="flex flex-nowrap items-center justify-center gap-[9px] text-[16px] font-semibold text-[#2CADE4]"
                  href={`/${lang}/privacy-policy`}
                >
                  <span className="text-nowrap">
                    {dict["Product Safety link"]}
                  </span>
                  <ChevronRightIcon className="h-[15px]" />
                </Link>
              </>
            ) : (
              <>
                <div className="text-[24px]">
                  <MagicWords
                    delay={0.05}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text={dict["Product Safety title"]}
                  />
                </div>
                <div className="h-4" />
                <pre className="font-poppins flex flex-col items-start justify-center text-left text-[24px] font-normal leading-9 text-black">
                  {dict["Product Safety desc"]}
                </pre>
                <div className="h-4" />
                <Link
                  className="flex flex-nowrap items-center justify-center gap-[9px] text-[16px] font-medium text-[#2CADE4]"
                  href={`/${lang}/privacy-policy`}
                >
                  <span className="text-nowrap">
                    {dict["Product Safety link"]}
                  </span>
                  <ChevronRightIcon className="h-[15px]" />
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="h-[150px]" />
      </div>
    </div>
  );
}
