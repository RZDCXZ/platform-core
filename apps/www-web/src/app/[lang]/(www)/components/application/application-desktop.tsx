"use client";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import MagicWords from "src/components/magic-words";

export function ApplicationDesktop() {
  const { lang } = useParams();
  const imageUrl = `/assets/application/application-desktop-${lang}.png`;

  return (
    <div className="bg-size-[min(100vw,1920px)_auto] mx-auto hidden w-full max-w-[1920px] flex-col items-center justify-center bg-[url('/assets/application/application-desktop-bg.svg')] bg-top bg-no-repeat pb-[min(10.42vw,200px)] pt-[min(5.83vw,112px)] sm:flex">
      <div className="text-bold text-black">
        <div className="text-[min(2.81vw,54px)] leading-[min(3.44vw,66px)]">
          <MagicWords
            delay={0.05}
            fontSize={1}
            fromColor="black"
            fontFamily="Noto Sans S Chinese"
            lineHeight={66 / 54}
            unit="em"
            text={t`Haivivi Pal APP 乐趣加码`}
          />
        </div>
      </div>

      <Link
        className="hover:!bg-[#2CADE4] active:!bg-[#2CADE4] hover:!text-white active:!text-white !bg-black !text-white mb-[min(2.92vw,56px)] mt-[min(2.08vw,40px)] flex h-[min(4.06vw,78px)] min-w-[min(10.42vw,200px)] flex-nowrap items-center justify-center text-nowrap rounded-full px-[1em] text-[min(1.25vw,24px)] font-bold"
        href={`/${lang}/application`}
      >
        {t`前往下载`}
        <ChevronRightIcon className="h-[min(1.88vw,36px)]" />
      </Link>

      <Image
        alt="application"
        className="h-[min(34.32vw,659px)] w-[min(75.05vw,1441px)]"
        height={659}
        src={imageUrl}
        width={1441}
      />
    </div>
  );
}
