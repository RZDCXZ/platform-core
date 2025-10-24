"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ContactUsLabels() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(844);
  useEffect(() => {
    setBannerHeight(844 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customMobile:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start text-black"
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
      >
        <div className="h-16 shrink-0" />
        <div className="flex h-[204px] w-[1474px] shrink-0 items-center justify-start bg-[url('/assets/contact-us/address-zh.svg')] bg-cover bg-center bg-no-repeat">
          <div className="w-24 shrink-0" />
          <div className="flex flex-col items-start justify-center text-black">
            {lang === LANGUAGES.EN ? (
              <>
                <p className="text-[32px] font-bold leading-[48px]">
                  Headquarters
                </p>
                <div className="h-2 shrink-0" />
                <pre
                  className="w-[940px] break-words text-[24px] font-normal leading-9 text-[#2D2B31]"
                  style={{
                    fontFamily: "Noto Sans S Chinese",
                  }}
                >
                  {t`地址：中国深圳·前海深港合作区南山街道前海鸿荣源中心A座12F \n时间：(GMT+8) 周一至周五， 10:00-18:30 \n电话：400-081-7878`}
                </pre>
              </>
            ) : (
              <>
                <p className="text-[32px] font-bold leading-[48px]">公司总部</p>
                <div className="h-2 shrink-0" />
                <pre
                  className="w-[940px] break-words text-[24px] font-normal leading-9 text-[#2D2B31]"
                  style={{
                    fontFamily: "Noto Sans S Chinese",
                  }}
                >
                  {t`地址：中国深圳·前海深港合作区南山街道前海鸿荣源中心A座12F \n时间：(GMT+8) 周一至周五， 10:00-18:30 \n电话：400-081-7878`}
                </pre>
              </>
            )}
          </div>
        </div>
        <div className="h-6 shrink-0" />
        <div className="grid w-[1474px] grid-cols-2 gap-6">
          <div className="flex h-[192px] w-full items-center rounded-[20px] bg-[#F9F9F9]">
            <div className="w-[60px] shrink-0" />
            <Image
              alt="dealer"
              height={96}
              src="/assets/contact-us/contact-us-dealer.svg"
              width={96}
            />
            <div className="w-4" />
            <div className="flex flex-col items-start justify-center">
              <p className="text-[24px] font-bold leading-[42px]">
                {t`成为经销商`}
              </p>
              <p className="text-[24px] leading-[42px] text-[#2D2B31]">
                bd@haivivi.com
              </p>
            </div>
          </div>
          <div className="flex h-[192px] w-full items-center rounded-[20px] bg-[#F9F9F9]">
            <div className="w-[60px] shrink-0" />
            <Image
              alt="dealer"
              height={96}
              src="/assets/contact-us/contact-us-cooperation.svg"
              width={96}
            />
            <div className="w-4" />
            <div className="flex flex-col items-start justify-center">
              <p className="text-[24px] font-bold leading-[42px]">
                {t`推广合作`}
              </p>
              <p className="text-[24px] leading-[42px] text-[#2D2B31]">
                media@haivivi.com
              </p>
            </div>
          </div>
          <div className="flex h-[192px] w-full items-center rounded-[20px] bg-[#F9F9F9]">
            <div className="w-[60px] shrink-0" />
            <Image
              alt="dealer"
              height={96}
              src="/assets/contact-us/contact-us-service.svg"
              width={96}
            />
            <div className="w-4" />
            <div className="flex flex-col items-start justify-center">
              <p className="text-[24px] font-bold leading-[42px]">
                {t`客户服务`}
              </p>
              <p className="text-[24px] leading-[42px] text-[#2D2B31]">
                fuwu@haivivi.com
              </p>
            </div>
          </div>
          <div className="flex h-[192px] w-full items-center rounded-[20px] bg-[#F9F9F9]">
            <div className="w-[60px] shrink-0" />
            <Image
              alt="dealer"
              height={96}
              src="/assets/contact-us/contact-us-intention.svg"
              width={96}
            />
            <div className="w-4" />
            <div className="flex flex-col items-start justify-center">
              <p className="text-[24px] font-bold leading-[42px]">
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
