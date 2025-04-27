"use client";

import React, { useState } from "react";

import { t } from "@lingui/macro";
import { Language } from "@repo/ui/language";
import { useScroll } from "ahooks";
import Image from "next/image";

import { SHOP_URL } from "src/config";

import LangInMenu from "../lang-in-menu";
import StoreButton from "../store-button";

interface HeaderProps {
  lang: string;
  initTextWhite?: boolean;
}

export function Header({ lang, initTextWhite = true }: HeaderProps) {
  const [showMenu, setShowMenu] = useState(false);
  const scroll = useScroll(
    typeof window !== "undefined" ? window.document : null,
  );

  const scrollTop = scroll?.top || 0;

  const opacity = Math.min(scrollTop / 100, 1);
  const backgroundColor = `rgba(255, 255, 255, ${opacity})`;

  return (
    <div
      className={`fixed left-0 top-0 w-full transition-all duration-200 z-50 ${initTextWhite ? "text-white" : "text-black"} `}
      style={{
        backgroundColor: showMenu ? "#2CADE4" : backgroundColor,
        height: showMenu ? "100vh" : "auto",
      }}
    >
      <div className="hidden slim:flex slim:flex-col slim:justify-center slim:items-center w-full">
        <div className="flex justify-center items-center w-full">
          <div className=" h-[60px] w-full flex justify-center items-center max-w-[1920px] flex-shrink-0 px-[80px] wide:px-[160px]">
            <div className="flex items-center justify-between h-full w-full">
              <div className=" h-full flex justify-center items-center">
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
                  className={`h-full flex items-center space-x-[24px] ml-[36px] text-[13px] font-light ${opacity < 1 ? "" : "text-black"}  'text-black'`}
                >
                  <a
                    className="h-full flex items-center"
                    href={SHOP_URL}
                    rel="noopener"
                    target="_blank"
                  >
                    {t`产品`}
                  </a>
                  <a
                    className="h-full flex items-center"
                    href={`/${lang}/application`}
                  >
                    {t`应用下载`}
                  </a>
                  <a
                    className="h-full flex items-center"
                    href={`/${lang}/support`}
                  >
                    {t`支持中心`}
                  </a>
                </div>
              </div>
              <div className="flex space-x-[24px]">
                <StoreButton lang={lang} />
                <Language
                  className="hidden slim:block text-[13px]"
                  lang={lang}
                  whiteIcon={opacity < 1 && initTextWhite}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className=" px-8 block slim:hidden py-[20px] w-full">
        <div className=" grid grid-cols-3 ">
          <div className="flex justify-start items-center">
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
          <div className="flex justify-center items-center">
            <a href={`/${lang}`}>
              <Image
                alt="logo"
                className="h-auto mx-auto cancelDownload"
                height={24}
                src={showMenu ? "/assets/logo-white.svg" : "/assets/logo.svg"}
                width={110}
              />
            </a>
          </div>
          <div className="flex justify-end items-center">
            <StoreButton inMenu={showMenu} lang={lang} showText={false} />
          </div>
        </div>
      </div>

      {showMenu ? (
        <div
          className="w-full flex flex-col justify-start items-center font-bold px-8 py-[44px] text-[30px] leading-10 text-white"
          style={{ height: "calc(100% - 60px)" }}
        >
          <a
            className="shrink-0 w-full h-20 flex justify-center items-center hover:bg-[#ffffff] hover:bg-opacity-20 hover:text-white rounded-[20px]"
            href={SHOP_URL}
            rel="noopener"
            target="_blank"
          >
            <div>{t`产品`}</div>
          </a>
          <a
            className="shrink-0 w-full h-20 flex justify-center items-center hover:bg-[#ffffff] hover:bg-opacity-20 hover:text-white rounded-[20px]"
            href={`/${lang}/application`}
          >
            <div>{t`应用下载`}</div>
          </a>
          <a
            className="shrink-0 w-full h-20 flex justify-center items-center hover:bg-[#ffffff] hover:bg-opacity-20 hover:text-white rounded-[20px]"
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
