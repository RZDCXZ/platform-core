"use client";

import { PlayCircleIcon } from "@heroicons/react/24/outline";
import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { useShopDialog } from "src/contexts";
import { CocomateHero } from "src/features/product/cocomate/type";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { cn } from "src/lib/utils";
interface HeroBannerProps {
  hero?: CocomateHero;
}
export function HeroMobile({ hero }: HeroBannerProps) {
  const { setIsShow } = useShopDialog();
  const cocomateUrl = "/assets/cocomate/cocomate.png";
  const lang = useLang();
  return (
    <div className="flex h-[min(187.21vw,805px)] w-full flex-col items-center justify-center bg-[url('/assets/cocomate/hero-mobile-bg.png')] bg-cover bg-center bg-no-repeat pt-[min(112.79vw,485px)] sm:hidden">
      <Image
        alt="cocomate"
        className="animate__animated animate__fadeInDown h-[min(11.63vw,49px)] w-[min(66.98vw,288px)]"
        height={50}
        src={cocomateUrl}
        width={288}
      />
      <div
        className={cn(
          "mb-[min(3.72vw,16px)] mt-[min(1.86vw,8px)] text-[min(4.65vw,16px)] font-medium leading-loose text-black",
          { "text-[min(3.9vw,16px)]": lang === LANGUAGES.EN },
        )}
      >
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          lineHeight={2}
          unit="em"
          text={t`全球首款端到端 AI 互动玩具`}
          className={cn("flex w-full items-center justify-start font-medium", {
            "ml-4 !font-normal": lang === LANGUAGES.EN,
          })}
        />
      </div>
      <div className="flex flex-row justify-between gap-[min(1.86vw,8px)]">
        <VideoDialog url={hero?.videoUrl || ""}>
          <div className="flex h-[min(13.02vw,56px)] min-w-[min(42.56vw,183px)] cursor-pointer flex-nowrap items-center justify-center gap-[min(0.93vw,4px)] text-nowrap rounded-full bg-black px-[1em] text-[min(4.65vw,20px)] font-bold text-white hover:text-[#2cade4] active:text-[#2cade4]">
            {t`观看视频`}
            <PlayCircleIcon className="h-[min(6.51vw,28px)]" />
          </div>
        </VideoDialog>
        <button
          className="flex h-[min(13.02vw,56px)] min-w-[min(30vw,129px)] cursor-pointer flex-nowrap items-center justify-center gap-[min(0.93vw,4px)] text-nowrap rounded-full bg-black px-[1em] text-[min(4.65vw,20px)] font-bold"
          onClick={() => {
            setIsShow(true);
          }}
        >
          <span className="bg-gradient-to-r from-[#2CADE4] from-[15.62%] to-[#EC655C] to-[84.37%] bg-clip-text text-transparent">
            {t`立即购买`}
          </span>
        </button>
      </div>
    </div>
  );
}
