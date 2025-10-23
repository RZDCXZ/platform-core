"use client";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { HomeApp } from "src/features/home";

import { LANGUAGES, useLang } from "src/lib/i18n";

interface HomeApplicationDesktopProps {
  app?: HomeApp;
}

export function HomeApplicationDesktop({ app }: HomeApplicationDesktopProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1180);
  const lang = useLang();
  useEffect(() => {
    setBannerHeight(1180 * (scale || 1));
  }, [scale]);
  let imageWebUrl1 = app?.imageWebUrls?.[1];
  if (!imageWebUrl1) {
    imageWebUrl1 =
      lang === LANGUAGES.ZH
        ? "/assets/home-application-app-zh-1.svg"
        : "/assets/home-application-app-1.svg";
  }
  let imageWebUrl2 = app?.imageWebUrls?.[0];
  if (!imageWebUrl2) {
    imageWebUrl2 =
      lang === LANGUAGES.ZH
        ? "/assets/home-application-app-zh-2.svg"
        : "/assets/home-application-app-2.svg";
  }
  return (
    <div
      className="customDesktop:block hidden overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full items-center justify-center"
        style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
      >
        <div className="flex h-full w-[1920px] items-center justify-center bg-white bg-[url('/assets/home-application-bg-ellipse.svg')] bg-contain bg-center bg-no-repeat py-[50px]">
          <div className="z-10 ml-[300px] flex w-[600px] shrink-0 flex-col items-start justify-center gap-[16px] px-0">
            <div className="w-full font-bold">
              {lang === LANGUAGES.ZH ? (
                <div className="w-full">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={66}
                    text="好多、好看、好玩"
                  />
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={66}
                    text="尽在 Haivivi Pal"
                    totalDelay={0.45}
                  />
                </div>
              ) : (
                <div className="w-full">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={66}
                    text="Your personalized"
                  />
                  <MagicWords
                    className="flex justify-start"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={66}
                    text="AI friend"
                    totalDelay={0.36}
                  />
                  <MagicWords
                    className="flex justify-start"
                    delay={0.02}
                    fontSize={54}
                    fromColor="black"
                    lineHeight={66}
                    text="for every day!"
                    totalDelay={0.66}
                  />
                </div>
              )}
            </div>
            <div className="whitespace-pre-line text-2xl font-normal leading-9 text-black">
              <div
                className={
                  lang === LANGUAGES.ZH
                    ? "w-full"
                    : "w-full text-2xl font-light leading-9"
                }
              >
                {t`Haivivi Pal 应用中拥有许多用户创造出的经典角色，\n 每个被创建的角色都有着独特的个性，\n并伴随着有趣的故事待你探索。\n此外，你还可以自由的捏出属于你自己的角色哦。`}
              </div>
            </div>
            <Link
              className={`flex h-[78px] flex-nowrap items-center justify-center gap-[9px] rounded-full !bg-black text-[24px] leading-[32px] text-white hover:bg-[#2CADE4] ${lang === LANGUAGES.EN ? "px-[36px]" : "px-[40px]"}`}
              href={
                lang === LANGUAGES.EN ? "/en/application" : "/zh/application"
              }
            >
              <span className="text-nowrap">{t`前往下载`}</span>
              <ChevronRightIcon className="h-[16px]" />
            </Link>
          </div>

          <div className="relative -ml-16 flex size-[1059px] shrink-0 items-center justify-between bg-[url('/assets/home-application-bg-star.svg')] bg-contain bg-center bg-no-repeat">
            <div className="absolute left-[275px] top-[89px]">
              <Image
                alt="babblepal app"
                height={840}
                src={imageWebUrl1}
                width={606}
              />
            </div>
            <div className="absolute -left-4 bottom-8">
              <Image
                alt="babblepal app"
                height={873}
                src={imageWebUrl2}
                width={627}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
