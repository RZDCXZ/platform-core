"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function IntelligenceDesktop() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.ZH
      ? "/assets/cocomate/intelligence-desktop-zh.png"
      : "/assets/cocomate/intelligence-desktop-en.png";

  return (
    <div className="mx-auto hidden w-full max-w-[1920px] flex-col items-center justify-center py-[min(6.25vw,120px)] sm:flex">
      <div className="text-bold mb-[min(1.25vw,24px)] text-black">
        <div className="text-[min(2.81vw,54px)] leading-[min(3.44vw,66px)]">
          <MagicWords
            delay={0.05}
            fontSize={1}
            fromColor="black"
            fontFamily="Noto Sans SC"
            lineHeight={66 / 54}
            unit="em"
            text={t`智能交互体验 轻松唤醒好朋友`}
          />
        </div>
      </div>

      <div className="mb-[min(2.08vw,40px)] text-center text-[min(1.25vw,24px)] font-light leading-[1.75] text-black">
        {t`语音智能感应，无需触碰，一声呼唤立即现身`}
        <br />
        {t`轻轻摇一摇，心意一动，即刻唤醒 AI 好伙伴`}
      </div>

      <Image
        alt="intelligence"
        className="h-[min(31.25vw,600px)] w-[min(54.69vw,1050px)]"
        height={600}
        src={imageUrl}
        width={1050}
      />
    </div>
  );
}
