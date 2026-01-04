"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { FeatureCard } from "./feature-card";
import { RiveAnimation } from "./rive-animation";

interface HomeFeatureDesktopProps {
  imageUrls?: string[];
}

export function HomeFeatureDesktop({ imageUrls }: HomeFeatureDesktopProps) {
  const lang = useLang();
  const router = useRouter();

  const { scale } = useWindowSizeContext();
  const [lastHeight, setLastHeight] = useState(860);
  useEffect(() => {
    setLastHeight(860 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:block mt-[min(9.375vw,180px)] hidden"
      style={{ height: `calc(${lastHeight}px)` }}
    >
      <div className="size-full overflow-x-hidden">
        <div
          className="flex size-full flex-col items-center justify-start"
          style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
        >
          {lang === LANGUAGES.EN ? (
            <>
              <MagicWords
                className="mb-12 flex items-center justify-center font-bold"
                delay={0.05}
                fontSize={54}
                fromColor="black"
                fontFamily="Noto Sans S Chinese"
                lineHeight={66}
                text="Get Ready for a Fantastic AI Ride!"
                totalDelay={0.9}
              />
            </>
          ) : (
            <MagicWords
              className="mb-12 flex flex-wrap items-center justify-center font-bold"
              delay={0.05}
              fontSize={54}
              fromColor="black"
              lineHeight={66}
              text="与你一同踏上这场 AI 奇旅"
            />
          )}

          <div className="flex w-full items-center justify-center">
            <div className="w-24" />
            <div className="flex h-[640px] w-full items-center justify-center space-x-6">
              <div className="relative h-[640px] w-[384px] shrink-0">
                <div className="flex size-full flex-col items-center justify-between">
                  <div className="h-[232px] w-[384px]">
                    <FeatureCard
                      context={t`地球的伙伴，\n光之奇旅即刻启程 ！\n一起探索和平与正义\n的力量吧 ！`}
                      backgroundColorClass="bg-[#FFF4BB]"
                      textColorClass="text-[#AC5F3B]"
                      textPositionClass={
                        lang === LANGUAGES.ZH
                          ? "leading-[18px] -right-[0%] top-1/2 w-[56.25%] -translate-y-11 text-[14px]"
                          : "right-[-2%] top-1/2 w-[56.25%] -translate-y-11"
                      }
                      imagePositionClass="absolute -left-[26%] bottom-0"
                      iconSrc="/assets/home-feature/comet.svg"
                      // imageSrc="/assets/home-feature/dagga.riv"
                    />
                  </div>
                  <div className="group relative size-[384px] overflow-hidden rounded-[20px]">
                    <Image
                      alt="bg2"
                      className="size-full transition-transform duration-300 ease-in-out"
                      height={384}
                      src={imageUrls?.[0] || "/assets/video-cover-2.png"}
                      width={384}
                    />
                    <MouseMoveImageContainer
                      onClick={() => router.push(`/${lang}/product/bubblepal`)}
                    >
                      <Image
                        alt="点击了解"
                        className="pointer-events-auto z-30 cursor-pointer select-none"
                        height={120}
                        src={
                          lang === LANGUAGES.EN
                            ? "/assets/view-more-en.svg"
                            : "/assets/learn-more-zh.png"
                        }
                        width={120}
                      />
                    </MouseMoveImageContainer>
                  </div>
                </div>
                <div className="pointer-events-none absolute -left-[150px] -top-[182px] z-50 h-[900px] w-[960px]">
                  <RiveAnimation src="/assets/home-feature/dagga3.riv" />
                </div>
              </div>
              <div className="relative h-[640px] w-[384px] shrink-0 overflow-hidden rounded-[20px]">
                <Image
                  alt="bg1"
                  className="size-full transition-transform duration-300 ease-in-out"
                  height={640}
                  src={imageUrls?.[1] || "/assets/video-cover-1.png"}
                  width={384}
                />
                <MouseMoveImageContainer
                  onClick={() => router.push(`/${lang}/product/cocomate`)}
                >
                  <Image
                    alt="点击了解"
                    className="pointer-events-auto z-30 cursor-pointer select-none"
                    height={120}
                    src={
                      lang === LANGUAGES.EN
                        ? "/assets/view-more-en.svg"
                        : "/assets/learn-more-zh.png"
                    }
                    width={120}
                  />
                </MouseMoveImageContainer>
              </div>
              <div className="relative h-[640px] w-[384px] shrink-0 overflow-hidden rounded-[20px]">
                <Image
                  alt="bg5"
                  className="size-full transition-transform duration-300 ease-in-out"
                  height={640}
                  src={imageUrls?.[2] || "/assets/video-cover-5.png"}
                  width={384}
                />
                <MouseMoveImageContainer
                  onClick={() => router.push(`/${lang}/product/cocomate`)}
                >
                  <Image
                    alt="点击了解"
                    className="pointer-events-auto z-30 cursor-pointer select-none"
                    height={120}
                    src={
                      lang === LANGUAGES.EN
                        ? "/assets/view-more-en.svg"
                        : "/assets/learn-more-zh.png"
                    }
                    width={120}
                  />
                </MouseMoveImageContainer>
              </div>
              <div className="relative h-[640px] w-[384px] shrink-0">
                <div className="flex size-full flex-col items-center justify-between">
                  <div className="group relative size-[384px] overflow-hidden rounded-[20px]">
                    <Image
                      alt="bg3"
                      className="size-full transition-transform duration-300 ease-in-out"
                      height={384}
                      src={imageUrls?.[3] || "/assets/video-cover-3.png"}
                      width={384}
                    />
                    <MouseMoveImageContainer
                      onClick={() => router.push(`/${lang}/product/bubblepal`)}
                    >
                      <Image
                        alt="点击了解"
                        className="pointer-events-auto z-30 cursor-pointer select-none"
                        height={120}
                        src={
                          lang === LANGUAGES.EN
                            ? "/assets/view-more-en.svg"
                            : "/assets/learn-more-zh.png"
                        }
                        width={120}
                      />
                    </MouseMoveImageContainer>
                  </div>
                  <div className="h-[232px] w-[384px]">
                    <FeatureCard
                      context={t`我会守护你的\n每一个奇思妙想， \n来我的发明空间\n见证超多妙趣脑洞 ！`}
                      backgroundColorClass="bg-[#B3E8FF]"
                      textColorClass="text-[#007FBF]"
                      textPositionClass="absolute left-[9%] top-1/2 w-[56.25%] -translate-y-[48px]"
                      imagePositionClass="absolute -right-[14%] bottom-[-1.5px]"
                      // imageSrc="/assets/home-feature/bubble.riv"
                    />
                  </div>
                </div>
                <div className="pointer-events-none absolute -left-[424px] -top-[180px] z-50 h-[900px] w-[960px]">
                  <RiveAnimation src="/assets/home-feature/bubble3.riv" />
                </div>
              </div>
            </div>
            <div className="w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}
