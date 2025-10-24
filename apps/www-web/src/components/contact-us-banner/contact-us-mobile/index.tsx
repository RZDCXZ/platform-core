"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export default function ContactUsMobile() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(870);
  useEffect(() => {
    setBannerHeight(870 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start text-black"
        style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
      >
        <div className="h-6 shrink-0" />
        {lang === LANGUAGES.EN ? (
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
        <div className="h-8 shrink-0" />
        <div className="flex h-[92px] w-[384px] items-center rounded-[16px] bg-[#F9F9F9]">
          <div className="w-6 shrink-0" />
          <Image
            alt="dealer"
            height={40}
            src="/assets/contact-us/contact-us-dealer.svg"
            width={40}
          />
          <div className="w-4" />
          <div className="flex flex-col items-start justify-center">
            <p className="text-base font-bold leading-6">{t`成为经销商`}</p>
            <p className="text-base leading-6">bd@haivivi.com</p>
          </div>
        </div>
        <div className="h-2 shrink-0" />
        <div className="flex h-[92px] w-[384px] items-center rounded-[16px] bg-[#F9F9F9]">
          <div className="w-6 shrink-0" />
          <Image
            alt="dealer"
            height={40}
            src="/assets/contact-us/contact-us-cooperation.svg"
            width={40}
          />
          <div className="w-4" />
          <div className="flex flex-col items-start justify-center">
            <p className="text-base font-bold leading-6">{t`推广合作`}</p>
            <p className="text-base leading-6">media@haivivi.com</p>
          </div>
        </div>
        <div className="h-2 shrink-0" />
        <div className="flex h-[92px] w-[384px] items-center rounded-[16px] bg-[#F9F9F9]">
          <div className="w-6 shrink-0" />
          <Image
            alt="dealer"
            height={40}
            src="/assets/contact-us/contact-us-service.svg"
            width={40}
          />
          <div className="w-4" />
          <div className="flex flex-col items-start justify-center">
            <p className="text-base font-bold leading-6">{t`客户服务`}</p>
            <p className="text-base leading-6">fuwu@haivivi.com</p>
          </div>
        </div>
        <div className="h-2 shrink-0" />
        <div className="flex h-[92px] w-[384px] items-center rounded-[16px] bg-[#F9F9F9]">
          <div className="w-6 shrink-0" />
          <Image
            alt="dealer"
            height={40}
            src="/assets/contact-us/contact-us-intention.svg"
            width={40}
          />
          <div className="w-4" />
          <div className="flex flex-col items-start justify-center">
            <p className="text-base font-bold leading-6">{t`投资意向`}</p>
            <p className="text-base leading-6">feng@haivivi.com</p>
          </div>
        </div>
        <div className="h-2 shrink-0" />
        <div className="flex h-[304px] w-[384px] rounded-[16px] bg-[url('/assets/contact-us/address-zh-mobile.svg')] bg-cover bg-center bg-no-repeat">
          <div className="w-6 shrink-0" />
          <div className="flex h-full flex-col items-start justify-end">
            {lang === LANGUAGES.EN ? (
              <>
                <p className="text-[18px] font-bold leading-[24px]">
                  Headquarters
                </p>
                <div className="h-4" />
                <p className="text-[14px] font-bold leading-[20px] text-[#2CADE4]">
                  Address
                </p>
                <p className="text-[14px] leading-[20px]">
                  12F, Building A,Qianhai Horoy Center, Nanshan Street, Shenzhen
                </p>
                <div className="h-2" />
                <p className="text-[14px] font-bold leading-[20px] text-[#2CADE4]">
                  Time
                </p>
                <p className="text-[14px] leading-[20px]">
                  (GMT+8) Monday to Friday, 10:00-18:30
                </p>
                <div className="h-2" />
                <p className="text-[14px] font-bold leading-[20px] text-[#2CADE4]">
                  Phone
                </p>
                <p className="text-[14px] leading-[20px]">400-081-7878</p>
                <div className="h-6" />
              </>
            ) : (
              <>
                <p className="text-[20px] font-bold leading-[30px]">公司总部</p>
                <div className="h-4" />
                <p className="text-[16px] font-bold leading-[24px] text-[#2CADE4]">
                  总部地址
                </p>
                <p className="text-[16px] leading-[24px]">
                  中国深圳·前海深港合作区南山街道前海鸿荣源中心A座12F
                </p>
                <div className="h-2" />
                <p className="text-[16px] font-bold leading-[24px] text-[#2CADE4]">
                  办公时间
                </p>
                <p className="text-[16px] leading-[24px]">
                  (GMT+8) 周一至周五， 10:00-18:30
                </p>
                <div className="h-2" />
                <p className="text-[16px] font-bold leading-[24px] text-[#2CADE4]">
                  联系电话
                </p>
                <p className="text-[16px] leading-[24px]">400-081-7878</p>
                <div className="h-6" />
              </>
            )}
          </div>
          <div className="w-6 shrink-0" />
        </div>
      </div>
    </div>
  );
}
