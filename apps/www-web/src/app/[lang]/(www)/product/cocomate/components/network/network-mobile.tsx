"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { NetworkAnimation } from "./network-animation";

export function NetworkMobile() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/network-mobile-en.png"
      : "/assets/cocomate/network-mobile-zh.png";

  return (
    <div className="flex w-full flex-col items-center justify-center py-[min(18.60vw,80px)] sm:hidden">
      <div className="mb-[min(1.86vw,8px)] text-[min(6.98vw,30px)] font-bold leading-[min(9.3vw,40px)] text-black">
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans SC"
          lineHeight={40 / 30}
          unit="em"
          text={t`一起去探索更辽阔的世界`}
        />
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans SC"
          lineHeight={40 / 30}
          unit="em"
          text={t`灵感时刻在线`}
          totalDelay={0.45}
        />
      </div>

      <div className="mb-[min(6.98vw,30px)] text-center text-[min(3.72vw,16px)] font-light leading-normal text-black">
        {t`Wi-Fi + 4G 蜂窝网络*，解锁更多使用场景`}
      </div>

      <Image
        alt="network"
        className="h-[min(54.19vw,233px)] w-[min(85.12vw,366px)]"
        height={233}
        src={imageUrl}
        width={366}
      />

      <NetworkAnimation className="mt-[min(16.28vw,70px)] h-[min(16.05vw,69px)] w-[min(93.02vw,400px)]" />
      <div
        className={`mt-6 px-[min(8vw,30px)] text-center font-sans text-[12px] font-light leading-normal tracking-tighter text-[#999] ${lang === LANGUAGES.EN ? "block" : "hidden"}`}
      >
        *CocoMate has a built-in 4G SIM card and only supports 4G signals in
        mainland China (excluding Hong Kong, Macao, and Taiwan). The
        availability of mobile data network services depends on the local
        carrier’s network and business deployment.
      </div>
    </div>
  );
}
