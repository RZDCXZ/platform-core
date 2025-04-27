"use client";

import { useEffect, useState } from "react";

import { t } from "@lingui/macro";
import Image from "next/image";

import { useWindowSizeContext } from "src/contexts";

interface ComponentProps {
  lang: string;
}

export function ContactUsLabels({ lang }: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(844);
  useEffect(() => {
    setBannerHeight(844 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customMobile:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full flex flex-col justify-start items-center text-black"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-16 flex-shrink-0" />
        <div
          className={`w-[1474px] h-[204px] bg-cover bg-no-repeat bg-center flex-shrink-0 bg-[url('/assets/contact-us/address-zh.svg')] flex justify-start items-center`}
        >
          <div className="w-24 flex-shrink-0" />
          <div className="flex flex-col justify-center items-start text-black">
            {lang === "en" ? (
              <>
                <p className=" font-bold text-[32px] leading-[48px]">
                  Headquarters
                </p>
                <div className="h-2 flex-shrink-0" />
                <pre
                  className="text-[24px] leading-9 w-[940px] text-wrap font-normal text-[#2D2B31]"
                  style={{
                    fontFamily: "Noto Sans S Chinese",
                  }}
                >
                  {t`地址：中国深圳·前海深港合作区南山街道前海鸿荣源中心A座12F \n时间：(GMT+8) 周一至周五， 10:00-18:30`}
                </pre>
              </>
            ) : (
              <>
                <p className=" font-bold text-[32px] leading-[48px]">
                  公司总部
                </p>
                <div className="h-2 flex-shrink-0" />
                <pre
                  className="text-[24px] leading-9 w-[940px] text-wrap font-normal text-[#2D2B31]"
                  style={{
                    fontFamily: "Noto Sans S Chinese",
                  }}
                >
                  {t`地址：中国深圳·前海深港合作区南山街道前海鸿荣源中心A座12F \n时间：(GMT+8) 周一至周五， 10:00-18:30`}
                </pre>
              </>
            )}
          </div>
        </div>
        <div className="h-6 flex-shrink-0" />
        <div className="grid grid-cols-2 gap-6 w-[1474px]">
          <div className="w-full h-[192px] bg-[#F9F9F9] rounded-[20px] flex items-center">
            <div className="w-[60px] flex-shrink-0" />
            <Image
              alt="dealer"
              height={96}
              src="/assets/contact-us/contact-us-dealer.svg"
              width={96}
            />
            <div className="w-4" />
            <div className="flex flex-col justify-center items-start">
              <p className="text-[24px] leading-[42px] font-bold">
                {t`成为经销商`}
              </p>
              <p className="text-[24px] leading-[42px] text-[#2D2B31]">
                bd@haivivi.com
              </p>
            </div>
          </div>
          <div className="w-full h-[192px] bg-[#F9F9F9] rounded-[20px] flex items-center">
            <div className="w-[60px] flex-shrink-0" />
            <Image
              alt="dealer"
              height={96}
              src="/assets/contact-us/contact-us-cooperation.svg"
              width={96}
            />
            <div className="w-4" />
            <div className="flex flex-col justify-center items-start">
              <p className="text-[24px] leading-[42px] font-bold">
                {t`推广合作`}
              </p>
              <p className="text-[24px] leading-[42px] text-[#2D2B31]">
                media@haivivi.com
              </p>
            </div>
          </div>
          <div className="w-full h-[192px] bg-[#F9F9F9] rounded-[20px] flex items-center">
            <div className="w-[60px] flex-shrink-0" />
            <Image
              alt="dealer"
              height={96}
              src="/assets/contact-us/contact-us-service.svg"
              width={96}
            />
            <div className="w-4" />
            <div className="flex flex-col justify-center items-start">
              <p className="text-[24px] leading-[42px] font-bold">
                {t`客户服务`}
              </p>
              <p className="text-[24px] leading-[42px] text-[#2D2B31]">
                fuwu@haivivi.com
              </p>
            </div>
          </div>
          <div className="w-full h-[192px] bg-[#F9F9F9] rounded-[20px] flex items-center">
            <div className="w-[60px] flex-shrink-0" />
            <Image
              alt="dealer"
              height={96}
              src="/assets/contact-us/contact-us-intention.svg"
              width={96}
            />
            <div className="w-4" />
            <div className="flex flex-col justify-center items-start">
              <p className="text-[24px] leading-[42px] font-bold">
                {t`投资意向`}
              </p>
              <p className="text-[24px] leading-[42px] text-[#2D2B31]">
                feng@haivivi.com
              </p>
            </div>
          </div>
        </div>
        <div className="h-[120px]" />
      </div>
    </div>
  );
}
