"use client";

import { useEffect, useState } from "react";

import { t } from "@lingui/macro";
import { SubscribeForm } from "@repo/ui/subscription";
import Image from "next/image";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import type { CreateLeadsDto } from "src/features/pms";

interface HomeSubscribeProps {
  lang: string;
  doPost: (body: CreateLeadsDto) => Promise<boolean>;
}

export function HomeSubscribe({ lang, doPost }: HomeSubscribeProps) {
  const [isRegister, setIsRegister] = useState(false);
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(708);

  useEffect(() => {
    setBannerHeight(708 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="hidden customDesktop:block"
      id="home-banner-subscribe"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex flex-row items-end  justify-center px-[20px]  bg-white pb-[200px] w-full h-full"
        style={{ scale, transformOrigin: "bottom" }}
      >
        <div className="w-[555px] h-[708px] relative flex-shrink-0">
          <Image
            alt={t`订阅`}
            className="absolute bottom-0 right-0"
            height={588}
            src="/assets/home-subscribe-star.svg"
            width={588}
          />
          <Image
            alt={t`订阅`}
            className="absolute left-0 bottom-0"
            height={375}
            src="/assets/home-subscribe-left.svg"
            width={486}
          />
        </div>
        {!isRegister ? (
          <div className="text-center flex flex-col w-[576px] mb-[20px]">
            <div className="text-black font-bold text-[40px] mb-[8px]">
              <MagicWords
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text={t`交个朋友吧!`}
              />
            </div>
            <div className="text-black  w-full font-light text-[24px] leading-9 mb-[16px]">
              {t`第一时间了解 HAIVIVI 独家优惠和最新动态！`}
            </div>
            <SubscribeForm
              className="text-center w-[576px]"
              doPost={doPost}
              emailPlaceholder={t`输入你的 Email`}
              fontSize="24px"
              lang={lang}
              lineHeight="36px"
              onSuccess={() => {
                setIsRegister(true);
              }}
              submitButtonText={t`订阅 HAIVIVI`}
            />
          </div>
        ) : (
          <div className="flex flex-col justify-center items-center text-black w-[420px]">
            <div className="flex justify-center items-center bg-[#05CD99] w-16 h-16 rounded-full">
              <div className="w-8 h-8">
                <svg
                  height="32"
                  p-id="1467"
                  version="1.1"
                  viewBox="0 0 1024 1024"
                  width="32"
                >
                  <path
                    d="M864.554667 268.501333a42.666667 42.666667 0 0 1 0 60.330667L412.032 781.397333a42.453333 42.453333 0 0 1-22.613333 11.818667l-5.034667 0.597333H379.306667a42.496 42.496 0 0 1-27.648-12.416l-211.2-211.2a42.666667 42.666667 0 1 1 60.330666-60.330666l180.992 180.992 422.4-422.4a42.666667 42.666667 0 0 1 60.330667 0z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
            </div>
            <div className="h-6" />
            <div className="text-[32px] leading-[40px] font-bold">{t`订阅成功`}</div>
            <div className="h-[2px]" />
            <div
              className={`${lang === "en" ? "font-light" : "font-normal"} text-base leading-6`}
            >
              {t`感谢你对 Haivivi 的关注和支持`}
            </div>
            <div className="h-[100px]" />
          </div>
        )}
        <div className="w-[555px] h-[588px] relative flex-shrink-0">
          <Image
            alt={t`订阅`}
            className="absolute left-0 bottom-0"
            height={618}
            src="/assets/home-subscribe-star.svg"
            width={618}
          />
          <Image
            alt={t`订阅`}
            className="absolute right-0 bottom-0"
            height={330}
            src="/assets/home-subscribe-right.svg"
            width={480}
          />
        </div>
      </div>
    </div>
  );
}

export function HomeSubscribeWithMobile({ lang, doPost }: HomeSubscribeProps) {
  const [isRegister, setIsRegister] = useState(false);
  return (
    <div className="custom-em hidden customMobile:block">
      <div
        className={`${isRegister ? "h-[70vh]" : "h-[80vh]"} flex justify-center items-center flex-col bg-white overflow-hidden relative`}
      >
        <div className="absolute top-[10em] left-[-8em] w-[16.5em] h-[16.5em]">
          <Image
            alt="subscribe-bg-1"
            fill
            src="/assets/home-subscribe-star.svg"
          />
        </div>
        <div className="absolute top-[-1em] left-[10em] w-[16.5em] h-[16.5em]">
          <Image
            alt="subscribe-bg-2"
            fill
            src="/assets/home-subscribe-star.svg"
          />
        </div>
        {!isRegister && (
          <div className="text-center flex flex-col justify-center items-center w-full z-10">
            <div className="font-bold mb-[0.5em]">
              {lang === "en" ? (
                <MagicWords
                  delay={0.05}
                  fontSize={1.2}
                  fromColor="black"
                  lineHeight={1.5}
                  text={t`交个朋友吧!`}
                  unit="em"
                />
              ) : (
                <MagicWords
                  delay={0.05}
                  fontSize={30}
                  fromColor="black"
                  lineHeight={40}
                  text={t`交个朋友吧!`}
                />
              )}
            </div>
            <div
              className={`text-black w-full font-light text-[0.7em] leading-[1.5em] ${lang === "en" && "max-w-[80%]"} `}
            >
              {t`第一时间了解 HAIVIVI 独家优惠和最新动态！`}
            </div>
          </div>
        )}

        <div className="w-[15em] h-[10em] relative">
          <Image alt={t`订阅`} fill src="/assets/home-subscribe-mobile.png" />
        </div>

        {!isRegister ? (
          <div className="text-center flex flex-col w-[15em] mt-[1.5em]">
            <SubscribeForm
              className="text-center w-full"
              doPost={doPost}
              emailPlaceholder={t`输入你的 Email`}
              lang={lang}
              onSuccess={() => {
                setIsRegister(true);
              }}
              submitButtonText={t`订阅 HAIVIVI`}
            />
          </div>
        ) : (
          <div className="flex flex-col justify-center items-center text-black w-full mt-[1.5em]">
            <div className="flex justify-center items-center bg-[#05CD99] w-16 h-16 rounded-full">
              <div className="w-8 h-8">
                <svg
                  height="32"
                  p-id="1467"
                  version="1.1"
                  viewBox="0 0 1024 1024"
                  width="32"
                >
                  <path
                    d="M864.554667 268.501333a42.666667 42.666667 0 0 1 0 60.330667L412.032 781.397333a42.453333 42.453333 0 0 1-22.613333 11.818667l-5.034667 0.597333H379.306667a42.496 42.496 0 0 1-27.648-12.416l-211.2-211.2a42.666667 42.666667 0 1 1 60.330666-60.330666l180.992 180.992 422.4-422.4a42.666667 42.666667 0 0 1 60.330667 0z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
            </div>
            <div className="h-3" />
            <div className="text-[1.2em] leading-[1.5em] font-bold">{t`订阅成功`}</div>
            <div className="h-[0.1em]" />
            <div
              className={`${lang === "en" ? "font-light" : "font-normal"} text-base leading-6`}
            >
              {t`感谢你对 Haivivi 的关注和支持`}
            </div>
            <div className="h-[5em]" />
          </div>
        )}
      </div>
    </div>
  );
}
