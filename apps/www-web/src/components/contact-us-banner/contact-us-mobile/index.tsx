"use client";

import { useEffect, useState } from "react";

import { t } from "@lingui/macro";
import Image from "next/image";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

interface ComponentProps {
  lang: string;
}

export default function ContactUsMobile({ lang }: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(870);
  useEffect(() => {
    setBannerHeight(870 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full flex flex-col justify-start items-center text-black"
        style={{ scale, transformOrigin: "center" }}
      >
        <div className="h-6 flex-shrink-0" />
        {lang === "en" ? (
          <MagicWords
            delay={0.05}
            fontSize={32}
            fromColor="black"
            lineHeight={40}
            text="Contact US"
          />
        ) : (
          <MagicWords
            delay={0.05}
            fontSize={30}
            fromColor="black"
            lineHeight={40}
            text="联系我们"
          />
        )}
        <div className="h-8 flex-shrink-0" />
        <div className="w-[384px] h-[92px] bg-[#F9F9F9] rounded-[16px] flex items-center">
          <div className="w-6 flex-shrink-0" />
          <Image
            alt="dealer"
            height={40}
            src="/assets/contact-us/contact-us-dealer.svg"
            width={40}
          />
          <div className="w-4" />
          <div className="flex flex-col justify-center items-start">
            <p className="text-base leading-6 font-bold">{t`成为经销商`}</p>
            <p className="text-base leading-6">bd@haivivi.com</p>
          </div>
        </div>
        <div className="h-2 flex-shrink-0" />
        <div className="w-[384px] h-[92px] bg-[#F9F9F9] rounded-[16px] flex items-center">
          <div className="w-6 flex-shrink-0" />
          <Image
            alt="dealer"
            height={40}
            src="/assets/contact-us/contact-us-cooperation.svg"
            width={40}
          />
          <div className="w-4" />
          <div className="flex flex-col justify-center items-start">
            <p className="text-base leading-6 font-bold">{t`推广合作`}</p>
            <p className="text-base leading-6">media@haivivi.com</p>
          </div>
        </div>
        <div className="h-2 flex-shrink-0" />
        <div className="w-[384px] h-[92px] bg-[#F9F9F9] rounded-[16px] flex items-center">
          <div className="w-6 flex-shrink-0" />
          <Image
            alt="dealer"
            height={40}
            src="/assets/contact-us/contact-us-service.svg"
            width={40}
          />
          <div className="w-4" />
          <div className="flex flex-col justify-center items-start">
            <p className="text-base leading-6 font-bold">{t`客户服务`}</p>
            <p className="text-base leading-6">fuwu@haivivi.com</p>
          </div>
        </div>
        <div className="h-2 flex-shrink-0" />
        <div className="w-[384px] h-[92px] bg-[#F9F9F9] rounded-[16px] flex items-center">
          <div className="w-6 flex-shrink-0" />
          <Image
            alt="dealer"
            height={40}
            src="/assets/contact-us/contact-us-intention.svg"
            width={40}
          />
          <div className="w-4" />
          <div className="flex flex-col justify-center items-start">
            <p className="text-base leading-6 font-bold">{t`投资意向`}</p>
            <p className="text-base leading-6">feng@haivivi.com</p>
          </div>
        </div>
        <div className="h-2 flex-shrink-0" />
        <div
          className={`w-[384px] h-[304px] bg-cover bg-no-repeat bg-center rounded-[16px] flex bg-[url('/assets/contact-us/address-zh-mobile.svg')]`}
        >
          <div className="w-6 flex-shrink-0" />
          <div className="h-full flex flex-col justify-end items-start">
            {lang === "en" ? (
              <>
                <p className="text-[18px] leading-[24px] font-bold">
                  Headquarters
                </p>
                <div className="h-4" />
                <p className="text-[14px] leading-[20px] text-[#2CADE4] font-bold">
                  Address
                </p>
                <p className="text-[14px] leading-[20px] ">
                  12F, Building A,Qianhai Horoy Center, Nanshan Street, Shenzhen
                </p>
                <div className="h-2" />
                <p className="text-[14px] leading-[20px] text-[#2CADE4] font-bold">
                  Time
                </p>
                <p className="text-[14px] leading-[20px] ">
                  (GMT+8) Monday to Friday, 10:00-18:30
                </p>
                <div className="h-6" />
              </>
            ) : (
              <>
                <p className="text-[20px] leading-[30px] font-bold">公司总部</p>
                <div className="h-4" />
                <p className="text-[16px] leading-[24px] text-[#2CADE4] font-bold">
                  总部地址
                </p>
                <p className="text-[16px] leading-[24px] ">
                  中国深圳·前海深港合作区南山街道前海鸿荣源中心A座12F
                </p>
                <div className="h-2" />
                <p className="text-[16px] leading-[24px] text-[#2CADE4] font-bold">
                  办公时间
                </p>
                <p className="text-[16px] leading-[24px] ">
                  (GMT+8) 周一至周五， 10:00-18:30
                </p>
                <div className="h-6" />
              </>
            )}
          </div>
          <div className="w-6 flex-shrink-0" />
        </div>
      </div>
    </div>
  );
}
