"use client";

import { t } from "@lingui/macro";
import MagicWords from "src/components/magic-words";

export function ChatDesktop() {
  return (
    <div className="hidden w-full bg-[#9E8058] sm:block">
      <div className="mx-auto flex h-[min(45.31vw,870px)] w-full max-w-[1920px] flex-col items-start justify-start bg-[url('/assets/cocomate/chat-desktop-zh.jpg')] bg-cover bg-center bg-no-repeat pl-[min(23.80vw,457px)] pt-[min(6.09vw,117px)]">
        <div className="text-bold text-white">
          <div className="text-[min(6.25vw,120px)] leading-[1.28]">
            <MagicWords
              delay={0.05}
              fontSize={1}
              fromColor="white"
              fontFamily={'"Muyao-Softbrush", "Muyao"'}
              lineHeight={1.28}
              unit="em"
              text={t`开口即聊`}
              marginX="-0.225_0,-0.392_0,-0.333_0,-0.133_0"
              className="flex w-full items-center justify-center font-normal"
            />
          </div>
          <div className="-mt-[min(2.08vw,40px)] text-[min(2.81vw,54px)] leading-[1.22]">
            <MagicWords
              delay={0.05}
              fontSize={1}
              fromColor="white"
              fontFamily="Noto Sans SC"
              lineHeight={66 / 54}
              unit="em"
              text={t`紧随你的节奏`}
              totalDelay={0.45}
              className="flex w-full items-center justify-start font-bold"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
