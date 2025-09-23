"use client";

import { t } from "@lingui/macro";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ChatMobile() {
  const lang = useLang();
  return (
    <div className={`flex h-[min(146.28vw,629px)] w-full flex-col items-center justify-start ${lang === LANGUAGES.EN ? 'bg-[url("/assets/cocomate/chat-mobile-en.jpeg")]' : 'bg-[url("/assets/cocomate/chat-mobile-zh.jpg")]'} bg-cover bg-center bg-no-repeat pt-[min(11.16vw,48px)] sm:hidden`}>
      <div className="text-[min(18.14vw,78px)] font-normal leading-[1.28] text-white">
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor={lang === LANGUAGES.EN ? "#2CADE4" : "white"}
          endColor={lang === LANGUAGES.EN ? "#FFE55E" : "white"}
          middleColor={lang === LANGUAGES.EN ? "#D1FBC2" : "white"}
          displayType={lang === LANGUAGES.EN ? "triple" : "none"}
          fontFamily={lang === LANGUAGES.EN ? "Caveat" : '"Muyao-Softbrush", "Muyao"'}
          lineHeight={1.28}
          unit="em"
          text={t`开口即聊`}
          marginX="-0.225_0,-0.392_0,-0.333_0,-0.133_0"
          className="flex w-full items-center justify-center font-normal"
        />
      </div>
      <div className="-mt-[min(4.08vw,21px)] text-[min(6.98vw,16px)] leading-[min(9.30vw,40px)]">
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="white"
          fontFamily="Noto Sans S Chinese"
          lineHeight={40 / 20}
          unit="em"
          text={t`紧随你的节奏`}
          totalDelay={0.45}
          className="flex w-full items-center justify-start font-bold"
        />
      </div>
    </div>
  );
}
