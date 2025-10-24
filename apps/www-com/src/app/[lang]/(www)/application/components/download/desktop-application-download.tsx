"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import {
  ApplicationDownload,
  ApplicationMaterial,
  ApplicationQr,
} from "src/features/application/type";
import { LANGUAGES, useLang } from "src/lib/i18n";
import ApplicationCards from "../cards/application-card";

interface DownloadBannerProps {
  download?: ApplicationDownload;
  qr?: ApplicationQr;
  material?: ApplicationMaterial;
}

export default function ApplicationDownloadDesktop({
  download,
  qr,
  material,
}: DownloadBannerProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1500);
  useEffect(() => {
    setBannerHeight(1500 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customMobile:hidden w-full overflow-hidden text-black"
      style={{ height: bannerHeight }}
    >
      <div className="h-[120px] shrink-0" />
      <div
        className="flex size-full flex-col items-center justify-start"
        style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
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
              src={material?.appImageWebUrl || ""}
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
                      qr?.download ||
                      "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg"
                    }
                    width={104}
                  />
                  <div className="absolute bottom-[-6px] left-[56px] size-[20px] rotate-45 bg-white" />
                </div>
              </div>
              {download?.iosUrl ? (
                <a className="cancelDownload w-[225px]" href={download?.iosUrl}>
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
              {download?.androidUrl ? (
                <a
                  className="cancelDownload w-[225px]"
                  href={download?.androidUrl}
                >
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
