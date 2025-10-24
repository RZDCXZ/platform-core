"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ExternalLink } from "src/components/external-link";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import {
  ApplicationDownload,
  ApplicationMaterial,
  ApplicationQr,
} from "src/features/application/type";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface DownloadBannerProps {
  download?: ApplicationDownload;
  qr?: ApplicationQr;
  material?: ApplicationMaterial;
}

export function ApplicationDownloadMobile({
  download,
  qr,
  material,
}: DownloadBannerProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1040);
  useEffect(() => {
    setBannerHeight(1040 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start"
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
      >
        <div className="h-[84px] shrink-0" />
        <div className="bg-fill flex h-[465px] w-[1000px] items-end justify-center bg-[url('/assets/application/download-bg-mobile.svg')] bg-center bg-no-repeat">
          <Image
            alt="phone"
            className="h-[464px] w-[304px]"
            height={464}
            src={material?.appImageMobileUrl || ""}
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
                  qr?.download ||
                  "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg"
                }
                width={104}
              />
              <div className="absolute bottom-[-6px] left-[56px] size-[20px] rotate-45 bg-white" />
            </div>
          </div>
          {download?.iosUrl ? (
            <a
              className="cancelDownload h-16 w-[160px]"
              href={download?.iosUrl || ""}
            >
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
          {download?.androidUrl ? (
            <ExternalLink
              className="cancelDownload h-16 w-[150px]"
              href={download?.androidUrl || ""}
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
