"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SHOP_URL } from "src/config";
import useElementPosition from "src/hooks/use-element-position";

import { useLang } from "src/lib/i18n";
import { Language } from "../language";

export function Footer() {
  const lang = useLang();
  const { ref, position } = useElementPosition();
  const { top } = position;
  const [bgHeight, setBgHeight] = useState(0);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const viewHeight = window.innerHeight;
    if (ref.current) {
      if (top < viewHeight) {
        setBgHeight(viewHeight - top);
      }
      if (top + 200 < viewHeight) {
        setOpacity(((viewHeight - top - 200) / 308) * 4);
      } else {
        setOpacity(0);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
  }, [top]);
  return (
    <footer
      className="slim:w-full slim:h-[308px] slim:relative slim:flex slim:justify-center slim:items-center hidden"
      ref={ref}
    >
      <div
        className="absolute bottom-0 left-0 z-0 max-h-[308px] w-full bg-[#2CADE4]"
        style={{ height: bgHeight }}
      />
      <div
        className="wide:px-[160px] max-w-(--breakpoint-desktop) z-10 flex size-full flex-col items-center justify-between px-[80px] py-10"
        id="content"
        style={{ opacity }}
      >
        <div className="flex size-full items-start justify-between">
          <Image
            alt="logo"
            height={24}
            src="/assets/logo-white.svg"
            width={110}
          />
          <div className="flex w-auto justify-center space-x-[60px] text-[13px]">
            <div className="space-y-[15px]">
              <div>
                <Link
                  className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                  href={SHOP_URL}
                  target="_blank"
                >
                  {t`产品`}
                </Link>
              </div>
              <div>
                <Link
                  className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                  href={`/${lang}/application`}
                >
                  {t`应用下载`}
                </Link>
              </div>
              <div>
                <Link
                  className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                  href={`/${lang}/support`}
                >
                  {t`支持中心`}
                </Link>
              </div>
            </div>

            <div className="space-y-[15px]">
              <div>
                <Link
                  className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                  href={`/${lang}/about-us`}
                >
                  {t`关于我们`}
                </Link>
              </div>
              <div>
                <Link
                  className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                  href={`/${lang}/contact-us`}
                >
                  {t`联系我们`}
                </Link>
              </div>
            </div>

            <div className="space-y-[15px]">
              <div>
                <Link
                  className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                  href={`/${lang}/privacy-policy`}
                  target="_blank"
                >
                  {t`隐私政策`}
                </Link>
              </div>
              <div>
                <Link
                  className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                  href={`/${lang}/user-agreement`}
                  target="_blank"
                >
                  {t`用户协议`}
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="flex size-full items-end justify-between">
          <div>
            <div className="flex justify-start space-x-[20px]">
              <a
                href="https://www.instagram.com/haivivi_official"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image
                  alt="ins"
                  className="white"
                  height={32}
                  src="/assets/social/ins.svg"
                  width={32}
                />
              </a>
              <a
                href="https://www.youtube.com/@haiviviofficial"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image
                  alt="youtube"
                  className="white"
                  height={32}
                  src="/assets/social/youtube.svg"
                  width={32}
                />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61561058786044"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image
                  alt="facebook"
                  className="white"
                  height={32}
                  src="/assets/social/facebook.svg"
                  width={32}
                />
              </a>
              <a
                href="https://www.tiktok.com/@haiviviofficial"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image
                  alt="tiktok"
                  className="white"
                  height={32}
                  src="/assets/social/tiktok.svg"
                  width={32}
                />
              </a>
            </div>
            <div className="text-left">
              <div className="mt-4 text-[12px] font-light leading-4">
                Copyright © 2024 HAIVIVI All Rights Reserved.
              </div>
              <div className="broad:hidden font-poppins mt-[7px] whitespace-normal break-words text-[9px] font-light leading-3">
                {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于"广告"（包装及参数、售后保障等商品信息除外）`}
              </div>
              <div className="broad:block font-poppins mt-[7px] hidden whitespace-normal break-words text-[9px] font-light leading-3">
                {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于"广告" （包装及参数、售后保障等商品信息除外）`}
              </div>
            </div>
          </div>
          <Language footer />
        </div>
      </div>
    </footer>
  );
}

export function FooterMobile() {
  const lang = useLang();
  const { ref, position } = useElementPosition();
  const { top } = position;
  const [bgHeight, setBgHeight] = useState(0);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const viewHeight = window.innerHeight;
    if (ref.current) {
      if (top < viewHeight) {
        setBgHeight(viewHeight - top);
        setOpacity((viewHeight - top) / 360);
      } else {
        setOpacity(0);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
  }, [top]);

  return (
    <footer className="slim:hidden relative h-[360px] w-full" ref={ref}>
      <div
        className="absolute bottom-0 left-0 z-0 max-h-[360px] w-full bg-[#2CADE4]"
        style={{ height: bgHeight }}
      />
      <div
        className="narrow:px-20 absolute left-0 z-10 flex size-full flex-col items-center justify-between px-12 py-10 text-white"
        style={{ opacity, top: 360 - bgHeight }}
      >
        <div className="flex w-full items-start justify-between text-[13px] leading-[26px]">
          <div className="flex flex-col items-start justify-start space-y-[4px]">
            <div>
              <a
                className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                href={SHOP_URL}
                rel="noopener"
                target="_blank"
              >
                {t`产品`}
              </a>
            </div>
            <div>
              <a
                className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                href={`/${lang}/application`}
              >
                {t`应用下载`}
              </a>
            </div>
            <div>
              <a
                className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                href={`/${lang}/support`}
              >
                {t`支持中心`}
              </a>
            </div>
          </div>
          <div className="flex flex-col items-start justify-start space-y-[4px]">
            <div>
              <a
                className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                href={`/${lang}/about-us`}
              >
                {t`关于我们`}
              </a>
            </div>
            <div>
              <a
                className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                href={`/${lang}/contact-us`}
              >
                {t`联系我们`}
              </a>
            </div>
          </div>
          <div className="flex flex-col items-start justify-start space-y-[4px]">
            <div>
              <a
                className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                href={`/${lang}/privacy-policy`}
                rel="noopener"
                target="_blank"
              >
                {t`隐私政策`}
              </a>
            </div>
            <div>
              <a
                className="font-light !text-white hover:!text-[#201F52] active:!text-[#201F52]"
                href={`/${lang}/user-agreement`}
                rel="noopener"
                target="_blank"
              >
                {t`用户协议`}
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-end">
          <Image
            alt="logo"
            className="h-6 w-[110px]"
            height={24}
            src="/assets/logo-white.svg"
            width={110}
          />
          <div className="h-6 shrink-0" />
          <div className="flex justify-start space-x-[20px]">
            <a
              href="https://www.instagram.com/haivivi_official"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Image
                alt="ins"
                className="white"
                height={32}
                src="/assets/social/ins.svg"
                width={32}
              />
            </a>
            <a
              href="https://www.youtube.com/@haiviviofficial"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Image
                alt="youtube"
                className="white"
                height={32}
                src="/assets/social/youtube.svg"
                width={32}
              />
            </a>
            <a
              href="https://www.facebook.com/profile.php?id=61561058786044"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Image
                alt="facebook"
                className="white"
                height={32}
                src="/assets/social/facebook.svg"
                width={32}
              />
            </a>
            <a
              href="https://www.tiktok.com/@haiviviofficial"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Image
                alt="tiktok"
                className="white"
                height={32}
                src="/assets/social/tiktok.svg"
                width={32}
              />
            </a>
          </div>
        </div>
        <div className="h-6 shrink-0" />

        <div className="text-[12px] leading-4">
          Copyright © 2024 HAIVIVI All Rights Reserved.
        </div>
        <div className="narrow:block font-poppins mt-2 hidden whitespace-normal break-words text-center text-[9px] leading-3">
          {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于"广告"（包装及参数、售后保障等商品信息除外）`}
        </div>
        <div className="narrow:hidden font-poppins mt-2 whitespace-normal break-words text-center text-[9px] leading-3">
          {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于"广告" （包装及参数、售后保障等商品信息除外）`}
        </div>
      </div>
    </footer>
  );
}
