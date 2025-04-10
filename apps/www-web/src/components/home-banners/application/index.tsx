"use client";

import { useEffect, useState } from "react";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import Link from "next/link";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import type { HomeApp } from "src/features/pms";

interface HomeApplicationProps {
  lang: string;
  app?: HomeApp;
}

export function HomeApplication({ lang, app }: HomeApplicationProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1180);
  useEffect(() => {
    setBannerHeight(1180 * (scale || 1));
  }, [scale]);
  let imageWebUrl1 = app?.imageWebUrls?.[1];
  if (!imageWebUrl1) {
    imageWebUrl1 =
      lang === "zh"
        ? "/assets/home-application-app-zh-1.svg"
        : "/assets/home-application-app-1.svg";
  }
  let imageWebUrl2 = app?.imageWebUrls?.[0];
  if (!imageWebUrl2) {
    imageWebUrl2 =
      lang === "zh"
        ? "/assets/home-application-app-zh-2.svg"
        : "/assets/home-application-app-2.svg";
  }
  return (
    <div
      className="hidden customDesktop:block overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full flex justify-center items-center"
        style={{ scale, transformOrigin: "center" }}
      >
        <div
          className=" py-[50px] bg-white flex justify-center items-center w-[1920px]
          h-full  bg-[url('/assets/home-application-bg-ellipse.svg')] bg-no-repeat bg-center bg-contain"
        >
          <div className="w-[600px] px-0 flex flex-col gap-[16px] items-start justify-center flex-shrink-0 z-10 ml-[300px]">
            <div className="font-bold w-full">
              {lang === "zh" ? (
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
            <div className="font-normal text-2xl leading-9 text-black whitespace-pre-line">
              <div
                className={
                  lang === "zh"
                    ? "w-full"
                    : "w-full text-2xl leading-9 font-light"
                }
              >
                {t`Haivivi Pal 应用中拥有许多用户创造出的经典角色，\n 每个被创建的角色都有着独特的个性，\n并伴随着有趣的故事待你探索。\n此外，你还可以自由的捏出属于你自己的角色哦。`}
              </div>
            </div>
            <Link
              className={`rounded-full bg-black hover:bg-[#2CADE4] hover:text-white text-white text-[24px] leading-[32px] flex gap-[9px] flex-nowrap justify-center items-center h-[78px] ${lang === "en" ? "px-[36px]" : "px-[40px]"}`}
              href={lang === "en" ? "/en/application" : "/zh/application"}
            >
              <span className="text-nowrap">{t`前往下载`}</span>
              <ChevronRightIcon className="h-[16px]" />
            </Link>
          </div>

          <div className="bg-[url('/assets/home-application-bg-star.svg')] bg-no-repeat bg-center bg-contain  w-[1059px] h-[1059px] relative flex justify-between items-center flex-shrink-0 -ml-16">
            <div className="absolute top-[89px] left-[275px]">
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

export function HomeApplicationWithMobile({ lang, app }: HomeApplicationProps) {
  let imageMobileUrl1 = app?.imageMobileUrls?.[1];
  if (!imageMobileUrl1) {
    imageMobileUrl1 =
      lang === "zh"
        ? "/assets/home-application-app-zh-1.png"
        : "/assets/home-application-app-1.png";
  }
  let imageMobileUrl2 = app?.imageMobileUrls?.[0];
  if (!imageMobileUrl2) {
    imageMobileUrl2 =
      lang === "zh"
        ? "/assets/home-application-app-zh-2.png"
        : "/assets/home-application-app-2.png";
  }
  return (
    <div className="custom-em hidden customMobile:block">
      <div className="w-full h-[100vh] bg-gradient-to-b from-[#F8E892] to-[#FFF] flex justify-center items-center flex-col bg-no-repeat bg-center bg-contain overflow-hidden relative">
        <div className="w-[90%] h-[100%] flex flex-col items-center justify-between z-10">
          <div className="w-full mt-[5em] flex flex-col justify-center">
            <div className="font-bold text-black">
              {lang === "zh" ? (
                <div>
                  <MagicWords
                    delay={0.05}
                    fontSize={30}
                    fromColor="black"
                    lineHeight={40}
                    text="好多、好看、好玩"
                  />
                  <MagicWords
                    delay={0.05}
                    fontSize={30}
                    fromColor="black"
                    lineHeight={40}
                    text="尽在 Haivivi Pal"
                    totalDelay={0.45}
                  />
                </div>
              ) : (
                <div>
                  <MagicWords
                    delay={0.02}
                    fontSize={1.2}
                    fromColor="black"
                    lineHeight={1.5}
                    text="Your personalized AI friend"
                    unit="em"
                  />
                  <MagicWords
                    delay={0.02}
                    fontSize={1.2}
                    fromColor="black"
                    lineHeight={1.5}
                    text="for every day!"
                    totalDelay={0.36}
                    unit="em"
                  />
                </div>
              )}
            </div>
            <div className="font-light text-[0.7em] text-black mt-4 text-center whitespace-pre-line">
              <div
                className={
                  lang === "zh" ? "font-normal text-base leading-6" : ""
                }
              >
                {t`应用中拥有许多用户创造出的经典角色\n每个被创建的角色都有着独特的个性\n并伴随着有趣的故事待你探索\n此外，你还可以自由的捏出属于你自己的角色哦`}
              </div>
            </div>
          </div>

          <Link
            className="w-[200px] h-[60px] mb-[3em] rounded-full bg-black hover:bg-[#2CADE4] hover:text-white text-white  flex flex-nowrap justify-center items-center"
            href={lang === "en" ? "/en/application" : "/zh/application"}
          >
            <span
              className={`text-nowrap ${lang === "en" ? "text-sm" : "text-base font-bold"}  leading-6 `}
            >
              {t`前往下载`}
            </span>
            <ChevronRightIcon className="h-[0.8em]" />
          </Link>
        </div>

        <div className="absolute top-[12em] w-[20em] h-[20em] bg-[url('/assets/home-application-bg-star.svg')] bg-no-repeat bg-center bg-contain flex justify-between items-center">
          <div className="absolute top-[2em] left-[6em] w-[15em] h-[22.5em]">
            <Image alt="application-app-1" fill src={imageMobileUrl1} />
          </div>
          <div className="absolute top-[4em] left-[-2em] w-[15em] h-[22.5em]">
            <Image alt="application-app-2" fill src={imageMobileUrl2} />
          </div>
        </div>
      </div>
    </div>
  );
}
