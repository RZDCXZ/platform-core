"use client";

import { Dialog, Transition } from "@headlessui/react";
import { t } from "@lingui/macro";
import Image from "next/image";
import { Fragment, useEffect, useState } from "react";
import { SubscribeForm } from "src/components/subscription";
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
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call -- 历史遗留问题
        setIsPrompt(true);
      } else {
        setIsShow(true);
      }
    }, 15000);
    return () => {
      clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
  }, [isPrompt, isShow, isRegister]);

  const handleClose = () => {
    setIsShow(false);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call -- 历史遗留问题
    setIsPrompt(true);
  };

  return (
    <Transition appear as={Fragment as any} show={isShow}>
      <Dialog
        as="div"
        className="max-w-(--breakpoint-mobile) relative z-50 min-w-[320px]"
        onClose={handleClose}
      >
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
      className="relative block h-[400px] w-[720px] overflow-hidden rounded-2xl bg-white text-black shadow-xl transition-all"
      style={{ scale, transformOrigin: "center" }}
    >
      <Image
        alt="subscription"
        fill
        src="/assets/subscription-dialog/subscription.svg"
      />
      <div className="absolute left-1/2 top-1/2 z-10 flex size-full -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-start p-6">
        <div className="flex w-full cursor-pointer justify-end">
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
              className={`w-[384px] text-center text-base leading-6 ${lang === "en" ? "font-poppins text-[16px] font-light leading-[24px]" : "font-sans text-[20px] font-normal leading-[26px]"}`}
            >
              {t`第一时间了解 HAIVIVI 独家优惠和最新动态！`}
            </div>
            <div className="h-6" />
            <SubscribeForm
              className={`text-center ${lang === "en" ? "h-[148px] w-[380px]" : "h-[116px] w-[320px]"} `}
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
            <div className="flex size-16 items-center justify-center rounded-full bg-[#05CD99]">
              <div className="size-8">
                <svg
                  height="32"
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
                  ? "text-[16px] font-light leading-[24px]"
                  : "text-[20px] font-normal leading-[26px]"
              }
            >
              {t`感谢你对 Haivivi 的关注和支持`}
            </div>
            <div className="h-6" />
            <button
              className={`flex h-[54px] w-[320px] items-center justify-center rounded-[10px] bg-[#2CADE4] text-white ${lang === "en" ? "text-[16px] leading-[24px]" : "text-[20px] leading-[26px]"}`}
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
      className={`block w-[360px] overflow-hidden rounded-2xl bg-white text-black shadow-xl transition-all ${isRegister ? "h-[400px]" : lang === "en" ? "h-[505px]" : "h-[492px]"} relative`}
      style={{ scale, transformOrigin: "center" }}
    >
      <div className="absolute left-1/2 top-1/2 z-10 flex size-full -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-start p-6">
        <div className="flex w-full cursor-pointer justify-end">
          <Image
            alt="close"
            height={24}
            onClick={handleClose}
            src="/assets/close.svg"
            width={24}
          />
        </div>
        {!isRegister ? (
          <div className="z-10 flex w-full flex-col items-center justify-center text-center">
            <div className="h-4" />
            <div className="text-[24px] font-bold leading-[30px]">{t`交个朋友吧!`}</div>
            <div className="h-2" />
            <div className="w-full text-[13px] font-light leading-[18px] text-black">
              {t`第一时间了解 HAIVIVI 独家优惠和最新动态！`}
            </div>
            <div className="relative h-[200px] w-[280px]">
              <Image
                alt="subscribe"
                fill
                src="/assets/home-subscribe-mobile.png"
              />
            </div>
            <div className="h-4" />
            <SubscribeForm
              className="h-[128px] w-[312px] text-center"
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
            <div className="flex size-16 items-center justify-center rounded-full bg-[#05CD99]">
              <div className="size-8">
                <svg
                  height="32"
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
                  ? "text-[16px] font-light leading-[24px]"
                  : "text-[20px] font-normal leading-[26px]"
              }
            >
              {t`感谢你对 Haivivi 的关注和支持`}
            </div>
            <div className="h-6" />
            <button
              className={`flex h-[54px] w-[320px] items-center justify-center rounded-[10px] bg-[#2CADE4] text-white ${lang === "en" ? "text-[16px] leading-[24px]" : "text-[20px] leading-[26px]"}`}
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
