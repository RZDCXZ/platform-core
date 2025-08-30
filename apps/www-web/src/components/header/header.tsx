"use client";

import { t } from "@lingui/macro";
import { useScroll } from "ahooks";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import LangInMenu from "../lang-in-menu";
import { Language } from "../language";
import StoreButton from "../store-button";

interface HeaderProps {
  lang: string;
  initTextWhite?: boolean;
}

export function Header({ lang, initTextWhite = true }: HeaderProps) {
  const searchParams = useSearchParams();
  const hideLayout = searchParams.get("hideLayout") === "true";

  const [showMenu, setShowMenu] = useState(false);
  const scroll = useScroll(
    typeof window !== "undefined" ? window.document : null,
  );

  if (hideLayout) {
    return null;
  }

  const scrollTop = scroll?.top || 0;

  const opacity = Math.min(scrollTop / 100, 1);
  const backgroundColor = `rgba(255, 255, 255, ${opacity})`;

  return (
    <div
      className={`fixed left-0 top-0 z-50 w-full transition-all duration-200 ${initTextWhite ? "text-white" : "text-black"} `}
      style={{
        backgroundColor: showMenu ? "#2CADE4" : backgroundColor,
        height: showMenu ? "100vh" : "auto",
      }}
    >
      <div className="slim:flex slim:flex-col slim:justify-center slim:items-center hidden w-full">
        <div className="flex w-full items-center justify-center">
          <div className="wide:px-[160px] max-w-(--breakpoint-desktop) flex h-[60px] w-full shrink-0 items-center justify-center px-[80px]">
            <div className="flex size-full items-center justify-between">
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <a href={`/${lang}`}>
                    <Image
                      alt="logo"
                      height={20}
                      src="/assets/logo.svg"
                      width={91}
                    />
                  </a>
                </div>
                <div
                  className={`ml-[36px] flex h-full items-center space-x-[24px] text-[13px] font-light ${opacity < 1 ? "" : "text-black"} 'text-black'`}
                >
                  <a
                    className="flex h-full items-center"
                    href={`/${lang}/product`}
                  >
                    {t`产品`}
                  </a>
                  <a
                    className="flex h-full items-center"
                    href={`/${lang}/application`}
                  >
                    {t`应用下载`}
                  </a>
                  <a
                    className="flex h-full items-center"
                    href={`/${lang}/support`}
                  >
                    {t`支持中心`}
                  </a>
                </div>
              </div>
              <div className="flex space-x-2">
                <StoreButton lang={lang} />
                <Language
                  className="slim:block hidden text-[13px]"
                  lang={lang}
                  whiteIcon={opacity < 1 && initTextWhite}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="slim:hidden block w-full px-8 py-[20px]">
        <div className="grid grid-cols-3">
          <div className="flex items-center justify-start">
            {!showMenu ? (
              <Image
                alt="menu"
                className="cancelDownload"
                height={24}
                onClick={() => {
                  setShowMenu(true);
                }}
                src={
                  opacity < 1 && initTextWhite
                    ? "/assets/menu-white.svg"
                    : "/assets/menu.svg"
                }
                width={24}
              />
            ) : null}
            {showMenu ? (
              <Image
                alt="menu"
                height={24}
                onClick={() => {
                  setShowMenu(false);
                }}
                src="/assets/close-white.svg"
                width={24}
              />
            ) : null}
          </div>
          <div className="flex items-center justify-center">
            <a href={`/${lang}`}>
              <Image
                alt="logo"
                className="cancelDownload mx-auto h-auto"
                height={24}
                src={showMenu ? "/assets/logo-white.svg" : "/assets/logo.svg"}
                width={110}
              />
            </a>
          </div>
          <div className="flex items-center justify-end">
            <StoreButton inMenu={showMenu} lang={lang} showText={false} />
          </div>
        </div>
      </div>

      {showMenu ? (
        <div
          className="flex w-full flex-col items-center justify-start px-8 py-[44px] text-[30px] font-bold leading-10"
          style={{ height: "calc(100% - 60px)" }}
        >
          <a
            className="flex h-20 w-full shrink-0 items-center justify-center rounded-[20px] text-white! hover:bg-white! active:bg-white! hover:text-[#2CADE4]! active:text-[#2CADE4]!"
            href={`/${lang}/product`}
          >
            <div>{t`产品`}</div>
          </a>
          <a
            className="flex h-20 w-full shrink-0 items-center justify-center rounded-[20px] text-white! hover:bg-white! active:bg-white! hover:text-[#2CADE4]! active:text-[#2CADE4]!"
            href={`/${lang}/application`}
          >
            <div>{t`应用下载`}</div>
          </a>
          <a
            className="flex h-20 w-full shrink-0 items-center justify-center rounded-[20px] text-white! hover:bg-white! active:bg-white! hover:text-[#2CADE4]! active:text-[#2CADE4]!"
            href={`/${lang}/support`}
          >
            <div>{t`支持中心`}</div>
          </a>
          <div className="grow" />
          <LangInMenu lang={lang} />
        </div>
      ) : null}
    </div>
  );
}
