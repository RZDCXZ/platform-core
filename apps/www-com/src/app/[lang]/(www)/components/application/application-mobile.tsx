"use client";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import Link from "next/link";
import MagicWords from "src/components/magic-words";
import { HomeApp } from "src/features/home";
import { useLang, LANGUAGES } from "src/lib/i18n";

interface HomeApplicationMobileProps {
  app?: HomeApp;
}

export function HomeApplicationMobile({ app }: HomeApplicationMobileProps) {
  const lang = useLang();
  let imageMobileUrl1 = app?.imageMobileUrls?.[1];
  if (!imageMobileUrl1) {
    imageMobileUrl1 =
      lang === LANGUAGES.ZH
        ? "/assets/home-application-app-zh-1.png"
        : "/assets/home-application-app-1.png";
  }
  let imageMobileUrl2 = app?.imageMobileUrls?.[0];
  if (!imageMobileUrl2) {
    imageMobileUrl2 =
      lang === LANGUAGES.ZH
        ? "/assets/home-application-app-zh-2.png"
        : "/assets/home-application-app-2.png";
  }
  return (
    <div className="custom-em customMobile:block hidden">
      <div className="bg-linear-to-b relative flex h-screen w-full flex-col items-center justify-center overflow-hidden from-[#F8E892] to-[#FFF] bg-contain bg-center bg-no-repeat">
        <div className="z-10 flex h-full w-[90%] flex-col items-center justify-between">
          <div className="mt-[5em] flex w-full flex-col justify-center">
            <div className="font-bold text-black">
              {lang === LANGUAGES.ZH ? (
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
            <div className="mt-4 whitespace-pre-line text-center text-[0.7em] font-light text-black">
              <div
                className={
                  lang === LANGUAGES.ZH ? "text-base font-normal leading-6" : ""
                }
              >
                {lang === LANGUAGES.ZH
                  ? "应用中拥有许多用户创造出的经典角色\n每个被创建的角色都有着独特的个性\n并伴随着有趣的故事待你探索\n此外，你还可以自由的捏出属于你自己的角色哦"
                  : "Bubblepal supports multiple classic characters,\neach transforming in appearance and\naccompanied by unique stories.\nAdditionally, you have the freedom\nto create and define your own characters."}
              </div>
            </div>
          </div>

          <Link
            className="mb-[3em] flex h-[60px] w-[200px] flex-nowrap items-center justify-center rounded-full bg-black text-white hover:bg-[#2CADE4] hover:text-white"
            href={lang === LANGUAGES.EN ? "/en/application" : "/zh/application"}
          >
            <span
              className={`text-nowrap ${lang === LANGUAGES.EN ? "text-sm" : "text-base font-bold"} leading-6`}
            >
              {t`前往下载`}
            </span>
            <ChevronRightIcon className="h-[0.8em]" />
          </Link>
        </div>

        <div className="absolute top-[12em] flex size-[20em] items-center justify-between bg-[url('/assets/home-application-bg-star.svg')] bg-contain bg-center bg-no-repeat">
          <div className="absolute left-[6em] top-[2em] h-[22.5em] w-[15em]">
            <Image alt="application-app-1" fill src={imageMobileUrl1} />
          </div>
          <div className="absolute left-[-2em] top-[4em] h-[22.5em] w-[15em]">
            <Image alt="application-app-2" fill src={imageMobileUrl2} />
          </div>
        </div>
      </div>
    </div>
  );
}
