"use client";

import Link from "next/link";
import { useAudio } from "src/contexts/audio-context";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface NFCFooterProps {
  buyLink?: string;
}

export default function NFCFooter({ buyLink }: NFCFooterProps) {
  const lang = useLang();
  const { pauseAudio } = useAudio();

  const handleLinkClick = () => {
    pauseAudio();
  };

  return (
    <div
      className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 flex w-full min-w-[320px] flex-col items-center justify-center gap-6 p-6 [@media(min-aspect-ratio:430/816)]:pb-4"
      style={{
        background:
          "linear-gradient(180deg, rgba(255, 255, 255, 0.00) 0%, #FFF 15.31%)",
      }}
    >
      <Link
        href={buyLink ?? "#"}
        onClick={handleLinkClick}
        className="pointer-events-auto inline-flex h-16 w-full max-w-[1280px] items-center justify-center rounded-full !bg-[#50B9FA] text-xl font-medium text-white hover:!text-white active:!text-white"
      >
        {lang === LANGUAGES.ZH
          ? "Hai！一起玩耍吧！"
          : "Hai! Let's play Together!"}
      </Link>
      <p className="text-center text-xs font-normal leading-none text-neutral-400">
        Copyright © HAIVIVI All Rights Reserved.
      </p>
    </div>
  );
}
