"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function CertificationDesktop() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/certification-desktop-en.png"
      : "/assets/cocomate/certification-desktop-zh.png";

  return (
    <div className="mx-auto hidden w-full max-w-[1920px] flex-col items-center justify-center sm:flex">
      <div className="text-bold mb-[min(2.5vw,48px)] text-black">
        <div className="text-[min(2.81vw,54px)] leading-[min(3.44vw,66px)]">
          <MagicWords
            delay={0.05}
            fontSize={1}
            fromColor="black"
            fontFamily="Noto Sans SC"
            lineHeight={66 / 54}
            unit="em"
            text={t`全球认证`}
          />
        </div>
      </div>

      <Image
        alt="safety"
        className="h-[min(3.65vw,70px)] w-[min(62.5vw,1200px)]"
        height={70}
        src={imageUrl}
        width={1200}
      />
    </div>
  );
}
