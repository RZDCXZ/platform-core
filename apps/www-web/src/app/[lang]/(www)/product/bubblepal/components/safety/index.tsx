"use client";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductSafety({ dict }: { dict: any }) {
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

export function ProductSafetyMobile({
  dict,
}: {
  dict: any;
}) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(660);
  useEffect(() => {
    setBannerHeight(660 * (scale || 1));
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
        <div className="h-[60px] shrink-0" />
        {lang === LANGUAGES.EN ? (
          <>
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="Safety is Our"
            />
            <MagicWords
              className="-mt-4 flex items-center justify-center"
              delay={0.05}
              displayType="block"
              fontFamily="Caveat"
              fontSize={50}
              lineHeight={75}
              text="First Priority"
              totalDelay={0.7}
            />
            <div className="h-4 shrink-0" />
            <Image
              alt="safety-image"
              className="h-[250px] w-[380px] shrink-0"
              height={280}
              src="/assets/product-safety/image.svg"
              width={380}
            />
            <div className="h-6 shrink-0" />
            <div className="shrink-0 text-center text-[13px] font-light leading-[18px] text-black">
              <div>The safety and reliability of our products</div>
              <div>are fundamental rights of out users</div>
              <div>and our foremost core value.</div>
              <div>This philosophy guides our product and service design,</div>
              <div>ensuring that we provide safe, dependable produccts.</div>
              <div>We firmly believe that true innovation lies in</div>
              <div>this commitment to safety and reliability.</div>
            </div>
          </>
        ) : (
          <>
            <MagicWords
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="安全第一"
            />
            <div className="h-4 shrink-0" />
            <Image
              alt="safety-image"
              className="h-[250px] w-[380px] shrink-0"
              height={280}
              src="/assets/product-safety/image.svg"
              width={380}
            />
            <div className="h-6 shrink-0" />
            <div className="shrink-0 text-center text-base font-normal leading-6 text-black">
              <div>产品的安全可靠是用户的基本权利</div>
              <div>同时也是我们的一项核心价值观</div>
              <div>我们设计产品和服务的理念就是为用户提供安全的产品</div>
              <div>并坚信这才是真正的创新</div>
            </div>
          </>
        )}

        <div className="h-6 shrink-0" />
        <Link
          className="flex flex-nowrap items-center justify-center gap-[6px] text-base font-bold leading-6 text-[#2CADE4]"
          href={`/${lang}/privacy-policy`}
        >
          <span className="text-nowrap">{dict["Product Safety link"]}</span>
          <ArrowRightIcon className="h-[15px]" />
        </Link>
      </div>
    </div>
  );
}
