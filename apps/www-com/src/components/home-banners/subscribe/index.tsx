"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { SubscribeForm } from "src/components/subscription";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import type { CreateLeadsDto } from "src/features/pms";

interface HomeSubscribeProps {
  doPost: (body: CreateLeadsDto) => Promise<boolean>;
}

export function HomeSubscribe({ doPost }: HomeSubscribeProps) {
  const lang = useLang();
  const [isRegister, setIsRegister] = useState(false);
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(708);

  useEffect(() => {
    setBannerHeight(708 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:block hidden"
      id="home-banner-subscribe"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-row items-end justify-center bg-white px-[20px] pb-[200px]"
        style={{ scale, transformOrigin: "bottom" }}
      >
        <div className="relative h-[708px] w-[555px] shrink-0">
          <Image
            alt={t`订阅`}
            className="absolute bottom-0 right-0"
            height={588}
            src="/assets/home-subscribe-star.svg"
            width={588}
          />
          <Image
            alt={t`订阅`}
            className="absolute bottom-0 left-0"
            height={375}
            src="/assets/home-subscribe-left.svg"
            width={486}
          />
        </div>
        {!isRegister ? (
          <div className="mb-[20px] flex w-[576px] flex-col text-center">
            <div className="mb-[8px] text-[40px] font-bold text-black">
              <MagicWords
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text={t`交个朋友吧!`}
              />
            </div>
            <div className="mb-[16px] w-full text-[24px] font-light leading-9 text-black">
              {t`第一时间了解 HAIVIVI 独家优惠和最新动态！`}
            </div>
            <SubscribeForm
              className="w-[576px] text-center"
              doPost={doPost}
              emailPlaceholder={t`输入你的 Email`}
              fontSize="24px"
              lineHeight="36px"
              onSuccess={() => {
                setIsRegister(true);
              }}
              submitButtonText={t`订阅 HAIVIVI`}
            />
          </div>
        ) : (
          <div className="flex w-[420px] flex-col items-center justify-center text-black">
            <div className="flex size-16 items-center justify-center rounded-full bg-[#05CD99]">
              <div className="size-8">
                <svg
                  height="32"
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
            <div className="text-[32px] font-bold leading-[40px]">{t`订阅成功`}</div>
            <div className="h-[2px]" />
            <div
              className={`${lang === LANGUAGES.EN ? "font-light" : "font-normal"} text-base leading-6`}
            >
              {t`感谢你对 Haivivi 的关注和支持`}
            </div>
            <div className="h-[100px]" />
          </div>
        )}
        <div className="relative h-[588px] w-[555px] shrink-0">
          <Image
            alt={t`订阅`}
            className="absolute bottom-0 left-0"
            height={618}
            src="/assets/home-subscribe-star.svg"
            width={618}
          />
          <Image
            alt={t`订阅`}
            className="absolute bottom-0 right-0"
            height={330}
            src="/assets/home-subscribe-right.svg"
            width={480}
          />
        </div>
      </div>
    </div>
  );
}

export function HomeSubscribeWithMobile({ doPost }: HomeSubscribeProps) {
  const lang = useLang();
  const [isRegister, setIsRegister] = useState(false);
  return (
    <div className="custom-em customMobile:block hidden">
      <div
        className={`${isRegister ? "h-[70vh]" : "h-[80vh]"} relative flex flex-col items-center justify-center overflow-hidden bg-white`}
      >
        <div className="absolute left-[-8em] top-[10em] z-0 size-[16.5em]">
          <Image
            alt="subscribe-bg-1"
            fill
            src="/assets/home-subscribe-star.svg"
          />
        </div>
        <div className="absolute left-[10em] top-[-1em] z-0 size-[16.5em]">
          <Image
            alt="subscribe-bg-2"
            fill
            src="/assets/home-subscribe-star.svg"
          />
        </div>
        {!isRegister && (
          <div className="z-10 flex w-full flex-col items-center justify-center text-center">
            <div className="mb-[0.5em] font-bold">
              {lang === LANGUAGES.EN ? (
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
              className={`w-full text-[0.7em] font-light leading-[1.5em] text-black ${lang === LANGUAGES.EN && "max-w-[80%]"} `}
            >
              {t`第一时间了解 HAIVIVI 独家优惠和最新动态！`}
            </div>
          </div>
        )}

        <div className="relative h-[10em] w-[15em]">
          <Image alt={t`订阅`} fill src="/assets/home-subscribe-mobile.png" />
        </div>

        {!isRegister ? (
          <div className="relative z-10 mt-[1.5em] flex w-[15em] flex-col text-center">
            <SubscribeForm
              className="w-full text-center"
              doPost={doPost}
              emailPlaceholder={t`输入你的 Email`}
              onSuccess={() => {
                setIsRegister(true);
              }}
              submitButtonText={t`订阅 HAIVIVI`}
            />
          </div>
        ) : (
          <div className="relative z-10 mt-[1.5em] flex w-full flex-col items-center justify-center text-black">
            <div className="flex size-16 items-center justify-center rounded-full bg-[#05CD99]">
              <div className="size-8">
                <svg
                  height="32"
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
            <div className="text-[1.2em] font-bold leading-[1.5em]">{t`订阅成功`}</div>
            <div className="h-[0.1em]" />
            <div
              className={`${lang === LANGUAGES.EN ? "font-light" : "font-normal"} text-base leading-6`}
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
