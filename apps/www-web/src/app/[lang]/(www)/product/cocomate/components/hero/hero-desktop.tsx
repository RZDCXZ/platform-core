"use client";

import { PlayCircleIcon } from "@heroicons/react/24/outline";
import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { useShopDialog } from "src/contexts";

interface ComponentProps {
  lang: string;
  videoUrl?: string;
}

export function HeroDesktop({ videoUrl }: ComponentProps) {
  const { setIsShow } = useShopDialog();
  const cocomateUrl = "/assets/cocomate/cocomate.png";
  let defaultVideoUrl = videoUrl;
  if (!defaultVideoUrl) {
    defaultVideoUrl =
      "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756973012273_09840576.mp4";
  }

  return (
    <div className="hidden w-full bg-[#F0FAFF] sm:block">
      <div className="animate__animated animate__fadeIn mx-auto h-[min(52.08vw,1000px)] w-full max-w-[1920px] bg-[url('/assets/cocomate/hero-desktop-bg.png')] bg-cover bg-center bg-no-repeat">
        <div className="flex w-fit flex-col items-center justify-center pl-[min(14.69vw,282px)] pt-[min(20.63vw,396px)]">
          <Image
            alt="cocomate"
            className="animate__animated animate__fadeInDown h-[min(4.17vw,80px)] w-[min(24.01vw,461px)]"
            height={80}
            src={cocomateUrl}
            width={461}
          />
          <div className="text-bold mb-[min(1.67vw,32px)] mt-[min(1.25vw,24px)] text-black">
            <div className="text-[min(1.67vw,32px)] leading-[min(2.5vw,48px)]">
              <MagicWords
                delay={0.05}
                fontSize={1}
                fromColor="black"
                fontFamily="Noto Sans SC"
                lineHeight={48 / 32}
                unit="em"
                text={t`全球首款端到端 AI 互动玩具`}
              />
            </div>
          </div>
          <div className="flex flex-row justify-between gap-[min(0.83vw,16px)]">
            <VideoDialog url={defaultVideoUrl || ""}>
              <div className="flex h-[min(4.17vw,80px)] min-w-[min(13.75vw,264px)] cursor-pointer flex-nowrap items-center justify-center gap-[min(0.34vw,6.5px)] text-nowrap rounded-full bg-black px-[1em] text-[min(1.67vw,32px)] font-bold text-white hover:text-[#2cade4] active:text-[#2cade4]">
                {t`查看视频`}
                <PlayCircleIcon className="h-[min(2.08vw,40px)]" />
              </div>
            </VideoDialog>
            <button
              className="flex h-[min(4.17vw,80px)] min-w-[min(13.75vw,264px)] cursor-pointer flex-nowrap items-center justify-center gap-[min(0.34vw,6.5px)] text-nowrap rounded-full bg-black px-[1em] text-[min(1.67vw,32px)] font-bold"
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
      </div>
    </div>
  );
}
