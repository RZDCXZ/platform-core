"use client";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import MagicWords from "src/components/magic-words";

export function ApplicationMobile() {
  const { lang } = useParams();
  const imageUrl = "/assets/application/application-mobile-zh.png";

  return (
    <div className="bg-linear-to-b flex w-full flex-col items-center justify-center from-[#F8E892] to-[#FFF] pb-[min(20.93vw,90px)] pt-[min(14.88vw,64px)] sm:hidden">
      <div className="mb-[min(5.58vw,24px)] text-[min(6.98vw,30px)] font-bold leading-[min(9.3vw,40px)] text-black">
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans S Chinese"
          lineHeight={40 / 30}
          unit="em"
          text={t`Haivivi Pal APP`}
        />
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans S Chinese"
          lineHeight={40 / 30}
          unit="em"
          text={t`乐趣加码`}
          totalDelay={0.45}
        />
      </div>

      <Image
        alt="application"
        className="w-full"
        height={419}
        src={imageUrl}
        width={430}
      />

      <Link
        className="hover:bg-[#2CADE4]! active:bg-[#2CADE4]! hover:text-white! active:text-white! bg-black! text-white! mt-[min(3.72vw,16px)] flex h-[min(13.95vw,60px)] min-w-[min(46.51vw,200px)] flex-nowrap items-center justify-center text-nowrap rounded-full px-[1em] text-[min(3.72vw,16px)] font-bold leading-[min(5.58vw,24px)]"
        href={`/${lang}/application`}
      >
        {t`前往下载`}
        <ChevronRightIcon className="h-[min(5.58vw,24px)]" />
      </Link>
    </div>
  );
}
