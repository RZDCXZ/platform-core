"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ExternalLink } from "src/components/external-link";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import ApplicationCards from "../cards";

import type { ApplicationPage } from "src/features/pms";

interface ComponentProps {
  applicationData?: ApplicationPage | null;
}

export default function ApplicationDownload({
  applicationData,
}: ComponentProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1500);
  useEffect(() => {
    setBannerHeight(1500 * (scale || 1));
  }, [scale]);
  let appImageWebUrl = applicationData?.material?.appImageWebUrl;
  if (!appImageWebUrl) {
    appImageWebUrl =
      lang === LANGUAGES.EN
        ? "/assets/application/phone.svg"
        : "/assets/application/phone-zh.svg";
  }
  let androidUrl = applicationData?.download?.androidUrl;
  if (!androidUrl) {
    androidUrl = "https://static.haivivi.com/build/HaiviviPal_global_b141.apk";
  }
  let iosUrl = applicationData?.download?.iosUrl;
  if (!iosUrl) {
    iosUrl = "https://apps.apple.com/us/app/haivivi-pal/id6504735196";
  }
  return (
    <div
      className="customMobile:hidden w-full overflow-hidden text-black"
      style={{ height: bannerHeight }}
    >
      <div className="h-[120px] shrink-0" />
      <div
        className="flex size-full flex-col items-center justify-start"
        style={{ scale, transformOrigin: "center" }}
      >
        <div className="relative h-[900px] w-[1920px]">
          <div className="absolute -right-[280px] bottom-0 h-[900px] w-[1950px]">
            <Image
              alt="bg-1"
              className="size-full"
              fill
              src="/assets/application/download-bg-1.svg"
            />
          </div>
          <div className="absolute bottom-0 right-0 z-10 h-[900px] w-[1668px]">
            <Image
              alt="phone"
              className="size-full"
              fill
              src={appImageWebUrl}
            />
          </div>
          <div className="absolute bottom-[220px] left-1/2 z-10 size-[57px] translate-x-[90px]">
            <Image
              alt="smile-1"
              className="size-full"
              fill
              src="/assets/application/smile-1.svg"
            />
          </div>
          <div className="absolute bottom-[460px] left-1/2 z-10 size-[100px] -translate-x-[40px]">
            <Image
              alt="ball"
              className="size-full"
              fill
              src="/assets/application/ball.svg"
            />
          </div>
          <div className="absolute bottom-[500px] left-1/2 z-10 size-[57px] translate-x-[840px]">
            <Image
              alt="smile-2"
              className="size-full"
              fill
              src="/assets/application/smile-2.svg"
            />
          </div>
          <div className="absolute bottom-[380px] left-1/2 size-[96px] translate-x-[680px]">
            <Image
              alt="notebook"
              className="size-full"
              fill
              src="/assets/application/notebook.svg"
            />
          </div>
          <div className="absolute bottom-[220px] left-[252px] z-10 flex flex-col items-start justify-start">
            {lang === LANGUAGES.EN ? (
              <>
                <MagicWords
                  className="flex justify-start font-bold"
                  delay={0.05}
                  fontSize={54}
                  fromColor="black"
                  lineHeight={66}
                  text="Embrace"
                />
                <MagicWords
                  className="flex justify-start font-bold"
                  delay={0.05}
                  fontSize={54}
                  fromColor="black"
                  lineHeight={66}
                  text="every journey."
                  totalDelay={0.7}
                />
              </>
            ) : (
              <>
                <MagicWords
                  className="flex justify-start font-bold"
                  delay={0.05}
                  fontSize={54}
                  fromColor="black"
                  lineHeight={66}
                  text="用心陪伴"
                />
                <MagicWords
                  className="flex justify-start font-bold"
                  delay={0.05}
                  fontSize={54}
                  fromColor="black"
                  lineHeight={66}
                  text="拥抱每一段旅程"
                  totalDelay={0.25}
                />
              </>
            )}
            <div className="h-[18px]" />
            <pre
              className={`${lang === LANGUAGES.EN ? "font-poppins leading-9" : "font-sans leading-[42px]"} text-[24px] font-light`}
            >
              {t`通过 Haivivi Pal 应用程序，\n用户可以通过切换角色，赋予玩偶百变性格；\n支持个性化自定义角色，输入对话预期，让体验更有趣；\n查看对话日志，随时了解对话主题及情绪变化。`}
            </pre>
            <div className="h-8" />
            <div className="flex items-center justify-start space-x-[12px]">
              <div className="group relative flex size-[90px] cursor-pointer items-center">
                <Image
                  alt="comment"
                  className="size-full"
                  height={90}
                  src="/assets/mobile/qrcode-new.svg"
                  width={90}
                />
                <div className="cancelDownload absolute -left-[38px] -top-[146px] hidden size-[136px] rounded-md bg-white p-[16px] shadow-sm group-hover:block">
                  <Image
                    alt="comment"
                    className="fill-[#2CADE4]"
                    height={104}
                    src={
                      applicationData?.qr?.download ||
                      "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg"
                    }
                    width={104}
                  />
                  <div className="absolute bottom-[-6px] left-[56px] size-[20px] rotate-45 bg-white" />
                </div>
              </div>
              {iosUrl ? (
                <a className="cancelDownload w-[225px]" href={iosUrl}>
                  <Image
                    alt="comment"
                    height={90}
                    src="/assets/mobile/appstore-new.svg"
                    width={225}
                  />
                </a>
              ) : (
                <Image
                  alt="comment"
                  height={90}
                  src="/assets/mobile/appstore-new.svg"
                  width={225}
                />
              )}
              {androidUrl ? (
                <a className="cancelDownload w-[225px]" href={androidUrl}>
                  <Image
                    alt="comment"
                    height={90}
                    src="/assets/mobile/android-new.svg"
                    width={216}
                  />
                </a>
              ) : (
                <Image
                  alt="comment"
                  height={90}
                  src="/assets/mobile/android-new.svg"
                  width={216}
                />
              )}
            </div>
          </div>
        </div>
        <ApplicationCards />
      </div>
    </div>
  );
}

export function ApplicationDownloadMobile({
  applicationData,
}: ComponentProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1040);
  useEffect(() => {
    setBannerHeight(1040 * (scale || 1));
  }, [scale]);
  let appImageMobileUrl = applicationData?.material?.appImageMobileUrl;
  if (!appImageMobileUrl) {
    appImageMobileUrl =
      lang === LANGUAGES.EN
        ? "/assets/application/phone-en-mobile.png"
        : "/assets/application/phone-zh-mobile.png";
  }
  let androidUrl = applicationData?.download?.androidUrl;
  if (!androidUrl) {
    androidUrl = "https://static.haivivi.com/build/HaiviviPal_global_b141.apk";
  }
  let iosUrl = applicationData?.download?.iosUrl;
  if (!iosUrl) {
    iosUrl = "https://apps.apple.com/us/app/haivivi-pal/id6504735196";
  }
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-[84px] shrink-0" />
        <div className="bg-fill flex h-[465px] w-[1000px] items-end justify-center bg-[url('/assets/application/download-bg-mobile.svg')] bg-center bg-no-repeat">
          <Image
            alt="phone"
            className="h-[464px] w-[304px]"
            height={464}
            src={appImageMobileUrl}
            width={304}
          />
        </div>
        <div className="h-[52px] shrink-0" />
        {lang === LANGUAGES.EN ? (
          <>
            <MagicWords
              className="flex justify-center font-bold"
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="Embrace"
            />
            <MagicWords
              className="flex justify-center font-bold"
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="every journey"
              totalDelay={0.95}
            />
          </>
        ) : (
          <>
            <MagicWords
              className="flex justify-center font-bold"
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="用心陪伴"
            />
            <MagicWords
              className="flex justify-center font-bold"
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="拥抱每一段旅程"
              totalDelay={0.25}
            />
          </>
        )}
        <div className="h-4 shrink-0" />
        {lang === LANGUAGES.EN ? (
          <div className="text-nowrap text-center text-sm leading-5">
            <p>Through the Haivivi Pal app,</p>
            <p>Users can switch roles</p>
            <p>to give the doll a variety of personalities;</p>
            <p>users can also view reports to stay updated</p>
            <p>on conversation topics and emotional changes.</p>
          </div>
        ) : (
          <div className="text-nowrap text-center text-base font-normal leading-6">
            <p>通过 Haivivi Pal 应用程序</p>
            <p>用户可以通过切换角色，赋予玩偶百变性格；</p>
            <p>支持个性化自定义角色，输入对话预期，让体验更有趣；</p>
            <p>查看对话日志，随时了解对话主题及情绪变化。</p>
          </div>
        )}
        <div className="h-6 shrink-0" />
        <div className="flex h-16 w-full items-center justify-center space-x-[4px]">
          <div className="group relative flex size-[64px] shrink-0 cursor-pointer items-center">
            <Image
              alt="comment"
              className="size-full"
              fill
              src="/assets/mobile/qrcode-new.svg"
            />
            <div className="cancelDownload absolute -left-[38px] -top-[146px] hidden size-[136px] rounded-md bg-white p-[16px] shadow-sm group-hover:block">
              <Image
                alt="comment"
                className="fill-[#2CADE4]"
                height={104}
                src={
                  applicationData?.qr?.download ||
                  "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg"
                }
                width={104}
              />
              <div className="absolute bottom-[-6px] left-[56px] size-[20px] rotate-45 bg-white" />
            </div>
          </div>
          {iosUrl ? (
            <a className="cancelDownload h-16 w-[160px]" href={iosUrl}>
              <Image
                alt="comment"
                className="size-full"
                height={64}
                src="/assets/mobile/appstore-new.svg"
                width={160}
              />
            </a>
          ) : (
            <Image
              alt="comment"
              className="h-16 w-[160px]"
              height={64}
              src="/assets/mobile/appstore-new.svg"
              width={160}
            />
          )}
          {androidUrl ? (
            <ExternalLink
              className="cancelDownload h-16 w-[150px]"
              href={androidUrl}
            >
              <Image
                alt="comment"
                className="size-full"
                height={64}
                src="/assets/mobile/android-new.svg"
                width={150}
              />
            </ExternalLink>
          ) : (
            <Image
              alt="comment"
              className="h-16 w-[150px]"
              height={64}
              src="/assets/mobile/android-new.svg"
              width={150}
            />
          )}
        </div>
        <div className="h-8 shrink-0" />
        <div className="flex h-[112px] w-full shrink-0 items-center justify-center">
          {lang === LANGUAGES.EN ? (
            <Image
              alt="card"
              height={112}
              src="/assets/application/card-en-mobile.svg"
              width={382}
            />
          ) : (
            <Image
              alt="card"
              height={112}
              src="/assets/application/card-zh-mobile.png"
              width={382}
            />
          )}
        </div>
      </div>
    </div>
  );
}
