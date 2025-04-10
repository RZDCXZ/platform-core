"use client";

import { useEffect, useState } from "react";

import { t } from "@lingui/macro";
import Image from "next/image";

import { ExternalLink } from "src/components/external-link";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import type { ApplicationPage } from "src/features/pms";

import ApplicationCards from "../cards";

interface ComponentProps {
  lang: string;
  applicationData?: ApplicationPage | null;
}

export default function ApplicationDownload({
  lang,
  applicationData,
}: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1500);
  useEffect(() => {
    setBannerHeight(1500 * (scale || 1));
  }, [scale]);
  let appImageWebUrl = applicationData?.material?.appImageWebUrl;
  if (!appImageWebUrl) {
    appImageWebUrl =
      lang === "en"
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
      <div className="h-[120px] flex-shrink-0" />
      <div
        className="w-full h-full flex flex-col justify-start items-center"
        style={{ scale, transformOrigin: "center" }}
      >
        <div className="w-[1920px] h-[900px] relative">
          <div className="absolute -right-[280px] bottom-0 w-[1950px] h-[900px]">
            <Image
              alt="bg-1"
              className="w-full h-full"
              fill
              src="/assets/application/download-bg-1.svg"
            />
          </div>
          <div className="absolute w-[1668px] h-[900px] right-0 bottom-0 z-10">
            <Image
              alt="phone"
              className="w-full h-full"
              fill
              src={appImageWebUrl}
            />
          </div>
          <div className="w-[57px] h-[57px] absolute bottom-[220px] left-1/2 translate-x-[90px] z-10">
            <Image
              alt="smile-1"
              className="w-full h-full"
              fill
              src="/assets/application/smile-1.svg"
            />
          </div>
          <div className="w-[100px] h-[100px] absolute bottom-[460px] left-1/2 -translate-x-[40px] z-10">
            <Image
              alt="ball"
              className="w-full h-full"
              fill
              src="/assets/application/ball.svg"
            />
          </div>
          <div className="w-[57px] h-[57px] absolute left-1/2 translate-x-[840px] bottom-[500px] z-10">
            <Image
              alt="smile-2"
              className="w-full h-full"
              fill
              src="/assets/application/smile-2.svg"
            />
          </div>
          <div className="w-[96px] h-[96px] absolute bottom-[380px] left-1/2 translate-x-[680px]">
            <Image
              alt="notebook"
              className="w-full h-full"
              fill
              src="/assets/application/notebook.svg"
            />
          </div>
          <div className="absolute left-[252px] bottom-[220px] z-10 flex flex-col justify-start items-start">
            {lang === "en" ? (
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
              className={`${lang === "en" ? "font-poppins leading-9" : "font-sans leading-[42px]"} text-[24px] font-light`}
            >
              {t`通过 Haivivi Pal 应用程序，\n用户可以通过切换角色，赋予玩偶百变性格；\n支持个性化自定义角色，输入对话预期，让体验更有趣；\n查看对话日志，随时了解对话主题及情绪变化。`}
            </pre>
            <div className="h-8" />
            <div className="flex justify-start items-center space-x-[12px]">
              <div className="relative flex items-center group cursor-pointer w-[90px] h-[90px]">
                <Image
                  alt="comment"
                  className="w-full h-full"
                  height={90}
                  src="/assets/mobile/qrcode-new.svg"
                  width={90}
                />
                <div className="hidden group-hover:block absolute -left-[38px] -top-[146px] bg-white p-[16px] w-[136px] h-[136px] rounded-md cancelDownload shadow">
                  <Image
                    alt="comment"
                    className="fill-[#2CADE4]"
                    height={104}
                    src={
                      applicationData?.qr?.downloadUrl ||
                      applicationData?.qr?.download ||
                      "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg"
                    }
                    width={104}
                  />
                  <div className="absolute left-[56px] bottom-[-6px] w-[20px] h-[20px] bg-white rotate-45" />
                </div>
              </div>
              {iosUrl ? (
                <a className="w-[225px] cancelDownload" href={iosUrl}>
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
                <a className="w-[225px] cancelDownload" href={androidUrl}>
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
        <ApplicationCards lang={lang} />
      </div>
    </div>
  );
}

export function ApplicationDownloadMobile({
  lang,
  applicationData,
}: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1040);
  useEffect(() => {
    setBannerHeight(1040 * (scale || 1));
  }, [scale]);
  let appImageMobileUrl = applicationData?.material?.appImageMobileUrl;
  if (!appImageMobileUrl) {
    appImageMobileUrl =
      lang === "en"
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
      className=" customDesktop:hidden w-full overflow-hidden text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full flex flex-col justify-start items-center"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-[84px] flex-shrink-0" />
        <div className="w-[1000px] h-[465px] bg-[url('/assets/application/download-bg-mobile.svg')] bg-no-repeat bg-fill bg-center flex justify-center items-end">
          <Image
            alt="phone"
            className="w-[304px] h-[464px]"
            height={464}
            src={appImageMobileUrl}
            width={304}
          />
        </div>
        <div className="h-[52px] flex-shrink-0" />
        {lang === "en" ? (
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
        <div className="h-4 flex-shrink-0" />
        {lang === "en" ? (
          <div className="text-sm leading-5 text-center text-nowrap">
            <p>Through the Haivivi Pal app,</p>
            <p>Users can switch roles</p>
            <p>to give the doll a variety of personalities;</p>
            <p>users can also view reports to stay updated</p>
            <p>on conversation topics and emotional changes.</p>
          </div>
        ) : (
          <div className="text-base leading-6 text-center font-normal text-nowrap">
            <p>通过 Haivivi Pal 应用程序</p>
            <p>用户可以通过切换角色，赋予玩偶百变性格；</p>
            <p>支持个性化自定义角色，输入对话预期，让体验更有趣；</p>
            <p>查看对话日志，随时了解对话主题及情绪变化。</p>
          </div>
        )}
        <div className="h-6 flex-shrink-0" />
        <div className="flex justify-center items-center space-x-[4px] w-full h-16">
          <div className="relative flex items-center group cursor-pointer w-[64px] h-[64px] flex-shrink-0">
            <Image
              alt="comment"
              className="w-full h-full"
              fill
              src="/assets/mobile/qrcode-new.svg"
            />
            <div className="hidden group-hover:block absolute -left-[38px] -top-[146px] bg-white p-[16px] w-[136px] h-[136px] rounded-md cancelDownload shadow">
              <Image
                alt="comment"
                className="fill-[#2CADE4]"
                height={104}
                src={
                  applicationData?.qr?.downloadUrl ||
                  applicationData?.qr?.download ||
                  "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg"
                }
                width={104}
              />
              <div className="absolute left-[56px] bottom-[-6px] w-[20px] h-[20px] bg-white rotate-45" />
            </div>
          </div>
          {iosUrl ? (
            <a className="w-[160px] h-16 cancelDownload" href={iosUrl}>
              <Image
                alt="comment"
                className="w-full h-full"
                height={64}
                src="/assets/mobile/appstore-new.svg"
                width={160}
              />
            </a>
          ) : (
            <Image
              alt="comment"
              className="w-[160px] h-16"
              height={64}
              src="/assets/mobile/appstore-new.svg"
              width={160}
            />
          )}
          {androidUrl ? (
            <ExternalLink
              className="w-[150px] h-16 cancelDownload"
              href={androidUrl}
            >
              <Image
                alt="comment"
                className="w-full h-full"
                height={64}
                src="/assets/mobile/android-new.svg"
                width={150}
              />
            </ExternalLink>
          ) : (
            <Image
              alt="comment"
              className="w-[150px] h-16"
              height={64}
              src="/assets/mobile/android-new.svg"
              width={150}
            />
          )}
        </div>
        <div className="h-8 flex-shrink-0" />
        <div className="w-full h-[112px] flex justify-center items-center flex-shrink-0">
          {lang === "en" ? (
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
