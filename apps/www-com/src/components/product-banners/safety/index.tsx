"use client";

import { useEffect, useState } from "react";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import Link from "next/link";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

export function ProductSafety({ dict, lang }: { dict: any; lang: string }) {
  const { scale } = useWindowSizeContext();

  const [bannerHeight, setBannerHeight] = useState(560);

  useEffect(() => {
    setBannerHeight(560 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customMobile:hidden w-full  bg-white text-black text-center font-semibold overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex flex-col justify-start items-center w-full h-full"
        style={{ scale, transformOrigin: "start" }}
      >
        <div className="flex justify-center items-center">
          <div>
            <Image
              alt="safety-image"
              height={282}
              src="/assets/product-safety/image.svg"
              width={416}
            />
          </div>
          <div className="ml-[80px] flex flex-col justify-center items-start bg-white text-black text-center font-semibold overflow-hidden">
            {lang === "en" ? (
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
                    className="w-full flex justify-start items-center -mt-4"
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
                <pre className="flex flex-col justify-center items-start text-left text-[16px] font-light font-poppins text-black">
                  {dict["Product Safety desc"]}
                </pre>
                <div className="h-2" />
                <Link
                  className="text-[#2CADE4] text-[16px] flex gap-[9px] flex-nowrap justify-center items-center font-semibold"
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
                <div className=" text-[24px]">
                  <MagicWords
                    delay={0.05}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text={dict["Product Safety title"]}
                  />
                </div>
                <div className="h-4" />
                <pre className="flex flex-col justify-center items-start text-left text-[24px] leading-9 font-normal font-poppins text-black">
                  {dict["Product Safety desc"]}
                </pre>
                <div className="h-4" />
                <Link
                  className="text-[#2CADE4] text-[16px] flex gap-[9px] flex-nowrap justify-center items-center font-medium"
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
  lang,
}: {
  dict: any;
  lang: string;
}) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(660);
  useEffect(() => {
    setBannerHeight(660 * (scale || 1));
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
        <div className="h-[60px] flex-shrink-0" />
        {lang === "en" ? (
          <>
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="Safety is Our"
            />
            <MagicWords
              className="flex justify-center items-center -mt-4"
              delay={0.05}
              displayType="block"
              fontFamily="Caveat"
              fontSize={50}
              lineHeight={75}
              text="First Priority"
              totalDelay={0.7}
            />
            <div className="h-4 flex-shrink-0" />
            <Image
              alt="safety-image"
              className="w-[380px] h-[250px] flex-shrink-0"
              height={280}
              src="/assets/product-safety/image.svg"
              width={380}
            />
            <div className="h-6 flex-shrink-0" />
            <div className="text-black font-light text-[13px] leading-[18px] flex-shrink-0 text-center">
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
            <div className="h-4 flex-shrink-0" />
            <Image
              alt="safety-image"
              className="w-[380px] h-[250px] flex-shrink-0"
              height={280}
              src="/assets/product-safety/image.svg"
              width={380}
            />
            <div className="h-6 flex-shrink-0" />
            <div className="text-black font-normal text-base leading-6 flex-shrink-0 text-center">
              <div>产品的安全可靠是用户的基本权利</div>
              <div>同时也是我们的一项核心价值观</div>
              <div>我们设计产品和服务的理念就是为用户提供安全的产品</div>
              <div>并坚信这才是真正的创新</div>
            </div>
          </>
        )}

        <div className="h-6 flex-shrink-0" />
        <Link
          className="text-[#2CADE4] text-base leading-6 flex gap-[6px] flex-nowrap justify-center items-center font-bold"
          href={`/${lang}/privacy-policy`}
        >
          <span className="text-nowrap">{dict["Product Safety link"]}</span>
          <ArrowRightIcon className="h-[15px]" />
        </Link>
      </div>
    </div>
  );
}
