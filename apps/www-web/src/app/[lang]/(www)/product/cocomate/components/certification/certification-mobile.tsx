"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";

export function CertificationMobile() {
  const imageUrl = "/assets/cocomate/certification-mobile-zh.png";

  return (
    <div className="flex w-full flex-col items-center justify-center sm:hidden">
      <div className="mb-[min(5.58vw,24px)] text-[min(6.98vw,30px)] font-bold leading-[min(9.3vw,40px)] text-black">
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans SC"
          lineHeight={40 / 30}
          unit="em"
          text={t`全球认证`}
        />
      </div>

      <Image
        alt="intelligence"
        className="h-[min(24.19vw,104px)] w-[min(73.72vw,317px)]"
        height={104}
        src={imageUrl}
        width={317}
      />
    </div>
  );
}
