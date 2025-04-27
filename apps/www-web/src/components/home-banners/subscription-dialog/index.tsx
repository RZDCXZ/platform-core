"use client";

import { Fragment, useEffect, useState } from "react";

import { Dialog, Transition } from "@headlessui/react";
import { t } from "@lingui/macro";
import { SubscribeForm } from "@repo/ui/subscription";
import Image from "next/image";

import { DESKTOP_MID_WIDTH, MOBILE_MAX_WIDTH } from "src/config";
import { useSubscribe, useWindowSizeContext } from "src/contexts";
import type { CreateLeadsDto } from "src/features/pms";

interface HomeSubstriptionDialogProps {
  lang: string;
  doPost: (body: CreateLeadsDto) => Promise<boolean>;
}

interface ItemProps {
  lang: string;
  doPost: (body: CreateLeadsDto) => Promise<boolean>;
  isRegister: boolean;
  setIsRegister: (value: boolean) => void;
  handleClose: () => void;
  scale: number;
}

export function HomeSubstriptionDialog({
  lang,
  doPost,
}: HomeSubstriptionDialogProps) {
  const { isPrompt, setIsPrompt } = useSubscribe();
  const [isShow, setIsShow] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  const [scale, setScale] = useState(1);

  const { width } = useWindowSizeContext();

  useEffect(() => {
    let useScale = 1;
    if (width) {
      if (width <= MOBILE_MAX_WIDTH) {
        useScale = parseFloat((width / MOBILE_MAX_WIDTH).toFixed(2));
      } else if (width <= DESKTOP_MID_WIDTH) {
        useScale = parseFloat((width / DESKTOP_MID_WIDTH).toFixed(2));
      }
    }
    setScale(useScale);
  }, [width]);

  useEffect(() => {
    if (isPrompt || isRegister || isShow) return;
    const timeout = setTimeout(() => {
      const email = localStorage.getItem("subscribe");
      if (email) {
        setIsRegister(true);
        setIsPrompt(true);
      } else {
        setIsShow(true);
      }
    }, 15000);
    return () => {
      clearTimeout(timeout);
    };
  }, [isPrompt, isShow, isRegister]);

  const handleClose = () => {
    setIsShow(false);
    setIsPrompt(true);
  };

  return (
    <Transition appear as={Fragment} show={isShow}>
      <Dialog
        as="div"
        className="relative z-50 max-w-[720px] min-w-[320px]"
        onClose={handleClose}
      >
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
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              {width && width > MOBILE_MAX_WIDTH ? (
                <HomeSubstriptionDialogItem
                  doPost={doPost}
                  handleClose={handleClose}
                  isRegister={isRegister}
                  lang={lang}
                  scale={scale}
                  setIsRegister={setIsRegister}
                />
              ) : (
                <HomeSubstriptionDialogItemWithMobile
                  doPost={doPost}
                  handleClose={handleClose}
                  isRegister={isRegister}
                  lang={lang}
                  scale={scale}
                  setIsRegister={setIsRegister}
                />
              )}
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

export function HomeSubstriptionDialogItem({
  lang,
  doPost,
  isRegister,
  setIsRegister,
  handleClose,
  scale,
}: ItemProps) {
  return (
    <Dialog.Panel
      className="block transform overflow-hidden rounded-2xl bg-white text-black shadow-xl transition-all w-[720px] h-[400px] relative"
      style={{ scale, transformOrigin: "center" }}
    >
      <Image
        alt="subscription"
        fill
        src="/assets/subscription-dialog/subscription.svg"
      />
      <div className="absolute w-full h-full z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col justify-start items-center p-6">
        <div className="w-full flex justify-end cursor-pointer">
          <Image
            alt="close"
            height={24}
            onClick={handleClose}
            src="/assets/close.svg"
            width={24}
          />
        </div>
        {!isRegister ? (
          <>
            <div className="h-6" />
            <Dialog.Title
              className={`font-bold ${lang === "en" ? "text-[36px] leading-[44px]" : "text-[32px] leading-[48px]"}`}
            >
              {t`交个朋友吧!`}
            </Dialog.Title>
            <div className="h-2" />
            <div
              className={`w-[384px] text-center text-base leading-6 ${lang === "en" ? "text-[16px] leading-[24px] font-light font-poppins" : "text-[20px] leading-[26px] font-normal font-sans"}`}
            >
              {t`第一时间了解 HAIVIVI 独家优惠和最新动态！`}
            </div>
            <div className="h-6" />
            <SubscribeForm
              className={`text-center ${lang === "en" ? "w-[380px] h-[148px]" : "w-[320px] h-[116px]"} `}
              dialog
              doPost={doPost}
              emailPlaceholder={t`输入你的 Email`}
              fontSize={lang === "en" ? "16px" : "20px"}
              lang={lang}
              lineHeight={lang === "en" ? "24px" : "26px"}
              onSuccess={() => {
                setIsRegister(true);
              }}
              submitButtonText={t`订阅 HAIVIVI`}
            />
          </>
        ) : (
          <>
            <div className="h-8" />
            <div className="flex justify-center items-center bg-[#05CD99] w-16 h-16 rounded-full">
              <div className="w-8 h-8">
                <svg
                  height="32"
                  p-id="1467"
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
            <div
              className={`${lang === "en" ? "text-[36px] leading-[44px]" : "text-[32px] leading-[48px]"} font-bold`}
            >
              {t`订阅成功`}
            </div>
            <div className="h-2" />
            <div
              className={
                lang === "en"
                  ? "text-[16px] leading-[24px] font-light"
                  : "text-[20px] leading-[26px] font-normal"
              }
            >
              {t`感谢你对 Haivivi 的关注和支持`}
            </div>
            <div className="h-6" />
            <button
              className={`h-[54px] w-[320px] flex justify-center items-center bg-[#2CADE4] rounded-[10px] text-white ${lang === "en" ? "text-[16px] leading-[24px]" : "text-[20px] leading-[26px]"}`}
              onClick={handleClose}
            >
              {t`关闭`}
            </button>
          </>
        )}
      </div>
    </Dialog.Panel>
  );
}

export function HomeSubstriptionDialogItemWithMobile({
  lang,
  doPost,
  isRegister,
  setIsRegister,
  handleClose,
  scale,
}: ItemProps) {
  return (
    <Dialog.Panel
      // eslint-disable-next-line no-nested-ternary -- 历史遗留问题，暂时忽略
      className={`block transform overflow-hidden rounded-2xl bg-white text-black shadow-xl transition-all w-[360px] ${isRegister ? "h-[400px]" : lang === "en" ? "h-[505px]" : "h-[492px]"} relative`}
      style={{ scale, transformOrigin: "center" }}
    >
      <div className="absolute w-full h-full z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col justify-start items-center p-6">
        <div className="w-full flex justify-end cursor-pointer">
          <Image
            alt="close"
            height={24}
            onClick={handleClose}
            src="/assets/close.svg"
            width={24}
          />
        </div>
        {!isRegister ? (
          <div className="text-center flex flex-col justify-center items-center w-full z-10">
            <div className="h-4" />
            <div className="font-bold text-[24px] leading-[30px]">{t`交个朋友吧!`}</div>
            <div className="h-2" />
            <div className="text-black w-full font-light text-[13px] leading-[18px]">
              {t`第一时间了解 HAIVIVI 独家优惠和最新动态！`}
            </div>
            <div className="w-[280px] h-[200px] relative">
              <Image
                alt="subscribe"
                fill
                src="/assets/home-subscribe-mobile.png"
              />
            </div>
            <div className="h-4" />
            <SubscribeForm
              className="text-center w-[312px] h-[128px]"
              dialog
              doPost={doPost}
              emailPlaceholder={t`输入你的 Email`}
              fontSize="14px"
              lang={lang}
              lineHeight="18px"
              onSuccess={() => {
                setIsRegister(true);
              }}
              submitButtonText={t`订阅 HAIVIVI`}
            />
          </div>
        ) : (
          <>
            <div className="h-8" />
            <div className="flex justify-center items-center bg-[#05CD99] w-16 h-16 rounded-full">
              <div className="w-8 h-8">
                <svg
                  height="32"
                  p-id="1467"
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
            <div
              className={`${lang === "en" ? "text-[36px] leading-[44px]" : "text-[32px] leading-[48px]"} font-bold`}
            >
              {t`订阅成功`}
            </div>
            <div className="h-2" />
            <div
              className={
                lang === "en"
                  ? "text-[16px] leading-[24px] font-light"
                  : "text-[20px] leading-[26px] font-normal"
              }
            >
              {t`感谢你对 Haivivi 的关注和支持`}
            </div>
            <div className="h-6" />
            <button
              className={`h-[54px] w-[320px] flex justify-center items-center bg-[#2CADE4] rounded-[10px] text-white ${lang === "en" ? "text-[16px] leading-[24px]" : "text-[20px] leading-[26px]"}`}
              onClick={handleClose}
            >
              {t`关闭`}
            </button>
          </>
        )}
      </div>
    </Dialog.Panel>
  );
}
