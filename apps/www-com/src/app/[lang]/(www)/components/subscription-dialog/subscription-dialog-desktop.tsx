"use client";

import { Dialog } from "@headlessui/react";
import { t } from "@lingui/macro";
import Image from "next/image";
import { SubscribeForm } from "src/components/subscription";
import { CreateLeadsDto } from "src/features/home";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface HomeSubscriptionDialogDesktopProps {
  doPost: (body: CreateLeadsDto) => Promise<boolean>;
  isRegister: boolean;
  setIsRegister: (value: boolean) => void;
  handleClose: () => void;
  scale: number;
}

export function HomeSubscriptionDialogDesktop({
  doPost,
  isRegister,
  setIsRegister,
  handleClose,
  scale,
}: HomeSubscriptionDialogDesktopProps) {
  const lang = useLang();
  return (
    <Dialog.Panel
      className="relative block h-[400px] w-[720px] overflow-hidden rounded-2xl bg-white text-black shadow-xl transition-all"
      style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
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
              className={`${lang === LANGUAGES.EN ? "text-[36px] leading-[44px]" : "text-[32px] leading-[48px]"} font-bold`}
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
              fontSize={lang === LANGUAGES.EN ? "16px" : "20px"}
              lineHeight={lang === LANGUAGES.EN ? "24px" : "26px"}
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
              className={`${lang === LANGUAGES.EN ? "text-[36px] leading-[44px]" : "text-[32px] leading-[48px]"} font-bold`}
            >
              {t`订阅成功`}
            </div>
            <div className="h-2" />
            <div
              className={
                lang === LANGUAGES.EN
                  ? "text-[16px] font-light leading-[24px]"
                  : "text-[20px] font-normal leading-[26px]"
              }
            >
              {t`感谢你对 Haivivi 的关注和支持`}
            </div>
            <div className="h-6" />
            <button
              className={`flex h-[54px] w-[320px] items-center justify-center rounded-[10px] bg-[#2CADE4] text-white ${lang === LANGUAGES.EN ? "text-[16px] leading-[24px]" : "text-[20px] leading-[26px]"}`}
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
