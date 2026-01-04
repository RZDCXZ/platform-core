"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { cn } from "src/lib/utils";
import { NetworkAnimation } from "./network-animation";

export function NetworkDesktop() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/network-desktop-en.png"
      : "/assets/cocomate/network-desktop-zh.png";
  const { setIsShow, isShow } = useShopDialog();
  return (
    <div className="mx-auto hidden w-full max-w-[1920px] flex-col items-center justify-center py-[min(6.25vw,120px)] sm:flex">
      <div className="text-bold mb-[min(0.83vw,16px)] text-black">
        <div className="text-[min(2.81vw,54px)] leading-[min(3.44vw,66px)]">
          <MagicWords
            delay={0.05}
            fontSize={1}
            fromColor="black"
            fontFamily="Noto Sans SC"
            lineHeight={66 / 54}
            unit="em"
            text={t`一起去探索更辽阔的世界`}
          />
          <MagicWords
            delay={0.05}
            fontSize={1}
            fromColor="black"
            fontFamily="Noto Sans SC"
            lineHeight={66 / 54}
            unit="em"
            text={t`灵感时刻在线`}
            totalDelay={0.45}
          />
        </div>
      </div>

      <div className="mb-[min(3.96vw,76px)] text-center text-[min(1.25vw,24px)] font-light leading-[1.75] text-black">
        {t`Wi-Fi + 4G 蜂窝网络*，解锁更多使用场景`}
      </div>
      <div className="relative h-[min(14.06vw,270px)] w-[min(50.52vw,970px)]">
        <div className="absolute left-0 top-0 h-[min(26.04vw,500px)] w-full">
          <MouseMoveImageContainer
            onClick={() => {
              setIsShow(true);
            }}
          >
            <Image
              alt="View More"
              className={cn("z-30 cursor-pointer", { hidden: isShow })}
              height={120}
              src={
                lang === LANGUAGES.EN
                  ? "/assets/view-more-en.svg"
                  : "/assets/view-more-zh.svg"
              }
              width={120}
            />
          </MouseMoveImageContainer>
        </div>
        <Image
          alt="network"
          className="size-full"
          height={270}
          src={imageUrl}
          width={970}
        />
      </div>

      <NetworkAnimation className="mt-[min(2.60vw,50px)] h-[min(8.96vw,172px)] w-[min(52.19vw,1002px)]" />

      <div className="mt-[min(3.49vw,67px)] px-[25%] text-center text-[min(0.63vw,12px)] font-normal leading-normal text-[#989898]">
        {t`*CocoMate 内置 4G SIM 卡，仅支持中国大陆地区 4G 信号（不含香港、澳门、台湾）。`}
        {lang === LANGUAGES.EN && <br />}
        {t`移动数据网络使用，需根据当地运营商网络和业务部署情况确定是否支持。`}
      </div>
    </div>
  );
}
