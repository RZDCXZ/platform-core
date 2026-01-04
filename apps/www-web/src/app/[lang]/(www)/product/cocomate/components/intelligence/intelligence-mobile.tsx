"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function IntelligenceMobile() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/intelligence-mobile-en.png"
      : "/assets/cocomate/intelligence-mobile-zh.png";

  return (
    <div className="flex w-full flex-col items-center justify-center py-[min(13.06vw,120px)] sm:hidden">
      <div className="mb-[min(1.86vw,8px)] text-[min(6.98vw,30px)] font-bold leading-[min(9.3vw,40px)] text-black">
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans SC"
          lineHeight={40 / 30}
          unit="em"
          text={t`智能交互体验`}
        />
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans SC"
          lineHeight={40 / 30}
          unit="em"
          text={t`轻松唤醒好朋友`}
          totalDelay={0.45}
        />
      </div>

      <div
        className={`mb-[min(5.58vw,24px)] text-center text-[min(3.72vw,16px)] font-light leading-normal text-black ${lang === LANGUAGES.EN ? "hidden" : "block"}`}
      >
        语音智能感应，无需触碰，一声呼唤立即现身
        <br />
        轻轻摇一摇，心意一动，即刻唤醒 AI 好伙伴
      </div>
      <div
        className={`mb-[min(5.58vw,24px)] text-center text-[min(3.72vw,16px)] font-light leading-normal text-black ${lang === LANGUAGES.EN ? "block" : "hidden"}`}
      >
        Voice-Sensing Tech: Summon them hands-free
        <br />
        Think it. Shake it. Activate your AI partner.
      </div>

      <Image
        alt="intelligence"
        className="h-[min(113.26vw,487px)] w-[min(88.37vw,380px)]"
        height={487}
        src={imageUrl}
        width={380}
      />
    </div>
  );
}
