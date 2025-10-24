"use client";

import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { t } from "@lingui/core/macro";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductSafetyMobile() {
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
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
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
          <span className="text-nowrap">{t`Product Safety link`}</span>
          <ArrowRightIcon className="h-[15px]" />
        </Link>
      </div>
    </div>
  );
}
