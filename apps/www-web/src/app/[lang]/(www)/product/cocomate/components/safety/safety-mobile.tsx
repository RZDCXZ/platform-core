"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function SafetyMobile() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/safety-mobile-en.png"
      : "/assets/cocomate/safety-mobile-zh.png";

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
          text={t`更柔软`}
        />
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans SC"
          lineHeight={40 / 30}
          unit="em"
          text={t`才能与你更亲近`}
          totalDelay={0.45}
        />
      </div>

      <div className="mb-[min(5.58vw,24px)] text-center text-[min(3.72vw,16px)] font-light leading-normal text-black">
        {t`可水洗，不怕脏，尽情开玩`}
      </div>

      <Image
        alt="intelligence"
        className="h-[min(107.21vw,461px)] w-[min(88.37vw,380px)]"
        height={461}
        src={imageUrl}
        width={380}
      />
    </div>
  );
}
