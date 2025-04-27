"use client";

import { Fragment, useEffect, useState } from "react";

import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/macro";
import { Language } from "@repo/ui/language";
import Image from "next/image";
import Link from "next/link";

import useElementPosition from "src/hooks/use-element-position";

import { Beian } from "../beian";

export function Footer({ lang }: { lang: string }) {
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
  }, [top]);
  return (
    <footer
      className="hidden slim:w-full slim:h-[308px] slim:relative slim:flex slim:justify-center slim:items-center"
      ref={ref}
    >
      <div
        className="w-full max-h-[308px] absolute bottom-0 left-0 z-0 bg-[#2CADE4]"
        style={{ height: bgHeight }}
      />
      <div
        className="h-full w-full max-w-[1920px] z-10 flex flex-col justify-between items-center px-[80px] py-10 wide:px-[160px]"
        id="content"
        style={{ opacity }}
      >
        <div className=" h-full flex justify-between items-start w-full">
          <Image
            alt="logo"
            height={24}
            src="/assets/logo-white.svg"
            width={110}
          />
          <div className="flex space-x-[60px] text-[13px] justify-center w-auto">
            <div className="space-y-[15px]">
              <div>
                <Link
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/product`}
                >
                  {t`产品`}
                </Link>
              </div>
              <div>
                <Link
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/application`}
                >
                  {t`应用下载`}
                </Link>
              </div>
              <div>
                <Link
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/support`}
                >
                  {t`支持中心`}
                </Link>
              </div>
            </div>

            <div className="space-y-[15px]">
              <div>
                <Link
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/about-us`}
                >
                  {t`关于我们`}
                </Link>
              </div>
              <div>
                <Link
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/contact-us`}
                >
                  {t`联系我们`}
                </Link>
              </div>
            </div>

            <div className="space-y-[15px]">
              <div>
                <Link
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/privacy-policy`}
                  target="_blank"
                >
                  {t`隐私政策`}
                </Link>
              </div>
              <div>
                <Link
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/user-agreement`}
                  target="_blank"
                >
                  {t`用户协议`}
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="h-full flex justify-between items-end w-full">
          <div>
            <div className="flex space-x-[20px] justify-start">
              <div className="relative inline-block group">
                <Image
                  alt="wechat"
                  className="white"
                  height={32}
                  src="/assets/social/wechat.svg"
                  width={32}
                />

                <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-white w-[136px] h-[136px] border border-gray-300 shadow-lg rounded-lg hidden group-hover:block">
                  <Image
                    alt="QR Code"
                    className="w-full h-full scale-[1.15] -translate-x-[2px]"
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
              <pre className="mt-[7px] font-light text-[9px] leading-3 broad:hidden font-poppins">
                {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于“广告”（包装及参数、售后保障等商品信息除外）1`}
              </pre>
              <pre className="hidden mt-[7px] font-light text-[9px] leading-3 broad:block font-poppins">
                {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于“广告”（包装及参数、售后保障等商品信息除外）2`}
              </pre>
              <Beian />
            </div>
          </div>
          <Language footer lang={lang} />
        </div>
      </div>
    </footer>
  );
}

export function FooterMobile({ lang }: { lang: string }) {
  const { ref, position } = useElementPosition();
  const { top } = position;
  const [bgHeight, setBgHeight] = useState(0);
  const [opacity, setOpacity] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  function closeModal() {
    setIsOpen(false);
  }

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
  }, [top]);

  return (
    <>
      <footer className="slim:hidden h-[360px] w-full relative" ref={ref}>
        <div
          className="w-full max-h-[360px] absolute bottom-0 left-0 z-0 bg-[#2CADE4]"
          style={{ height: bgHeight }}
        />
        <div
          className="w-full h-full absolute left-0 z-10 flex flex-col justify-between items-center text-white px-12 py-10 narrow:px-20"
          style={{ opacity, top: 360 - bgHeight }}
        >
          <div className="flex justify-between items-start w-full text-[13px] leading-[26px] ">
            <div className="flex flex-col justify-start items-start space-y-[4px]">
              <div>
                <a
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/product`}
                >
                  {t`产品`}
                </a>
              </div>
              <div>
                <a
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/application`}
                >
                  {t`应用下载`}
                </a>
              </div>
              <div>
                <a
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/support`}
                >
                  {t`支持中心`}
                </a>
              </div>
            </div>
            <div className="flex flex-col justify-start items-start space-y-[4px]">
              <div>
                <a
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/about-us`}
                >
                  {t`关于我们`}
                </a>
              </div>
              <div>
                <a
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/contact-us`}
                >
                  {t`联系我们`}
                </a>
              </div>
            </div>
            <div className="flex flex-col justify-start items-start space-y-[4px]">
              <div>
                <a
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/privacy-policy`}
                  rel="noopener"
                  target="_blank"
                >
                  {t`隐私政策`}
                </a>
              </div>
              <div>
                <a
                  className="text-white font-light hover:text-[#201F52]"
                  href={`/${lang}/user-agreement`}
                  rel="noopener"
                  target="_blank"
                >
                  {t`用户协议`}
                </a>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-end items-center">
            <Image
              alt="logo"
              className="w-[110px] h-6"
              height={24}
              src="/assets/logo-white.svg"
              width={110}
            />
            <div className="h-6 flex-shrink-0" />
            <div className="flex space-x-[20px] justify-start">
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
            <div className="h-6 flex-shrink-0" />
            <div className=" text-[12px] leading-4 ">
              Copyright © 2024 HAIVIVI All Rights Reserved.
            </div>
            <pre className="mt-2 text-[9px] leading-3 text-center hidden narrow:block font-poppins">
              {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于“广告”（包装及参数、售后保障等商品信息除外）1`}
            </pre>
            <pre className="mt-2 text-[9px] leading-3 text-center narrow:hidden font-poppins">
              {t`本网站直接或间接向消费者推销商品或者服务的商业宣传均属于“广告” （包装及参数、售后保障等商品信息除外）3`}
            </pre>
          </div>
        </div>
      </footer>
      <Transition appear as={Fragment} show={isOpen}>
        <Dialog as="div" className="relative z-50" onClose={closeModal}>
          <Transition.Child
            as={Fragment}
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
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-[220px] h-[284px] -translate-y-8">
                  <div className="bg-white h-[244px] p-2 pt-4 max-w-md transform overflow-hidden rounded-2xl text-center align-middle shadow-xl transition-all text-[#2D2B31] [16px] font-[700]">
                    <div className="font-[16px]">{t`扫码关注`}</div>
                    <div
                      className={lang === "zh" ? "mt-1" : ""}
                    >{t`Haivivi 官方微信公众号`}</div>

                    <Image
                      alt={t`二维码`}
                      className="w-full h-full -translate-x-[2px] -translate-y-[30px]"
                      height={160}
                      src="/assets/social/qrcode.svg"
                      width={160}
                    />
                  </div>

                  <div
                    className="relative bottom-0 left-1/2 cursor-pointer translate-y-4 ml-[-14px]"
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
