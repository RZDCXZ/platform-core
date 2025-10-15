"use client";

import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import useElementPosition from "src/hooks/use-element-position";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { Beian } from "../beian";
import { Language } from "../language";

export function Footer() {
  const lang = useLang();
  const searchParams = useSearchParams();
  const hideLayout = searchParams.get("hideLayout") === "true";

  const { ref, position } = useElementPosition();
  const { top } = position;
  const [bgHeight, setBgHeight] = useState(0);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    if (hideLayout) return;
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
  }, [top, hideLayout, ref]);

  if (hideLayout) {
    return null;
  }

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
                  className="font-light text-white! hover:!text-[#201F52] active:!text-[#201F52]"
                  href={`/${lang}/product/cocomate`}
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
              <div className="group relative inline-block">
                <Image
                  alt="wechat"
                  className="white"
                  height={32}
                  src="/assets/social/wechat.svg"
                  width={32}
                />

                <div className="absolute bottom-10 left-1/2 hidden size-[136px] -translate-x-1/2 rounded-lg border border-gray-300 bg-white shadow-lg group-hover:block">
                  <Image
                    alt="QR Code"
                    className="size-full -translate-x-[2px] scale-[1.15]"
                    height={136}
                    src="/assets/social/qrcode.svg"
                    width={136}
                  />

                  {/* 气泡三角 */}
                  <div
                    className="absolute bottom-0 left-1/2"
                    style={{
                      border: "16px solid transparent",
                      borderTopColor: "white",
                      borderBottom: 0,
                      margin: "0 0 -10px -16px",
                    }}
                  />
                </div>
              </div>
              <a
                href="https://www.xiaohongshu.com/user/profile/64b601e100000000140392e3?xhsshare=CopyLink&appuid=593a603e5e87e74de6242fe7&apptime=1720164468"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image
                  alt="red"
                  className="white"
                  height={32}
                  src="/assets/social/red.svg"
                  width={32}
                />
              </a>
              <a
                href="https://www.douyin.com/user/MS4wLjABAAAA1WIfdMwHjyIVDe7AmkVRVa8r2_uBTT190bR-15IBJALa3_88YnU_dPGHBQFLJu56"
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
              <pre className="broad:hidden font-poppins mt-[7px] whitespace-normal break-words text-[9px] font-light leading-3">
                {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于“广告”（包装及参数、售后保障等商品信息除外）`}
              </pre>
              <pre className="broad:block font-poppins mt-[7px] hidden whitespace-normal break-words text-[9px] font-light leading-3">
                {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于“广告”（包装及参数、售后保障等商品信息除外）`}
              </pre>
              <Beian />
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
  const searchParams = useSearchParams();
  const hideLayout = searchParams.get("hideLayout") === "true";

  const { ref, position } = useElementPosition();
  const { top } = position;
  const [bgHeight, setBgHeight] = useState(0);
  const [opacity, setOpacity] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  function closeModal() {
    setIsOpen(false);
  }

  useEffect(() => {
    if (hideLayout) return;
    const viewHeight = window.innerHeight;
    // 英文语言下，底部高度为380px（英文字数比中文多，mobile下比中文多换两行，所以高度要大），中文语言下，底部高度为360px
    const footerHeight = lang === LANGUAGES.EN ? 380 : 360;
    if (ref.current) {
      if (top < viewHeight) {
        setBgHeight(viewHeight - top);
        setOpacity((viewHeight - top) / footerHeight);
      } else {
        setOpacity(0);
      }
    }
  }, [top, hideLayout, ref, lang]);

  if (hideLayout) {
    return null;
  }

  return (
    <>
      <footer
        className={`slim:hidden relative w-full ${lang === LANGUAGES.EN ? "h-[380px]" : "h-[360px]"}`}
        ref={ref}
      >
        <div
          className={`absolute bottom-0 left-0 z-0 w-full bg-[#2CADE4] ${lang === LANGUAGES.EN ? "max-h-[380px]" : "max-h-[360px]"}`}
          style={{ height: bgHeight }}
        />
        <div
          className="narrow:px-20 absolute left-0 z-10 flex size-full flex-col items-center justify-between px-12 py-10 text-white"
          style={{
            opacity, top: (
              lang === LANGUAGES.EN ? 380 : 360) - bgHeight
          }}
        >
          <div className="flex w-full items-start justify-between text-[13px] leading-[26px]">
            <div className="flex flex-col items-start justify-start space-y-[4px]">
              <div>
                <a
                  className="font-light text-white! hover:!text-[#201F52] active:!text-[#201F52]"
                  href={`/${lang}/product/cocomate`}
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
              <Image
                alt="wechat"
                className="white"
                height={32}
                onClick={() => {
                  setIsOpen(true);
                }}
                src="/assets/social/wechat.svg"
                width={32}
              />

              <a
                href="https://www.xiaohongshu.com/user/profile/64b601e100000000140392e3?xhsshare=CopyLink&appuid=593a603e5e87e74de6242fe7&apptime=1720164468"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image
                  alt="red"
                  className="white"
                  height={32}
                  src="/assets/social/red.svg"
                  width={32}
                />
              </a>
              <a
                href="https://www.douyin.com/user/MS4wLjABAAAA1WIfdMwHjyIVDe7AmkVRVa8r2_uBTT190bR-15IBJALa3_88YnU_dPGHBQFLJu56"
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
            <div className="h-6 shrink-0" />
            <div className="text-[12px] leading-4">
              Copyright © 2024 HAIVIVI All Rights Reserved.
            </div>
            <pre className="narrow:block font-poppins mt-2 hidden whitespace-normal break-words text-center text-[9px] leading-3">
              {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于“广告”（包装及参数、售后保障等商品信息除外）`}
            </pre>
            <pre className="narrow:hidden font-poppins mt-2 whitespace-normal break-words text-center text-[9px] leading-3">
              {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于“广告” （包装及参数、售后保障等商品信息除外）`}
            </pre>
            <Beian />
          </div>
        </div>
      </footer>
      <Transition appear as={Fragment as any} show={isOpen}>
        <Dialog as="div" className="relative z-50" onClose={closeModal}>
          <Transition.Child
            as={Fragment as any}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment as any}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="h-[284px] w-[220px] -translate-y-8">
                  <div className="[16px] h-[244px] max-w-md overflow-hidden rounded-2xl bg-white p-2 pt-4 text-center align-middle font-bold text-[#2D2B31] shadow-xl transition-all">
                    <div className="font-[16px]">{t`扫码关注`}</div>
                    <div
                      className={lang === LANGUAGES.ZH ? "mt-1" : ""}
                    >{t`Haivivi 官方微信公众号`}</div>

                    <Image
                      alt={t`二维码`}
                      className="size-full -translate-x-[2px] -translate-y-[30px]"
                      height={160}
                      src="/assets/social/qrcode.svg"
                      width={160}
                    />
                  </div>

                  <div
                    className="relative bottom-0 left-1/2 ml-[-14px] translate-y-4 cursor-pointer"
                    onClick={closeModal}
                  >
                    <XMarkIcon
                      className="size-8"
                      color="white"
                      style={{
                        border: "2px solid white",
                        borderRadius: "50%",
                      }}
                    />
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}
