import { Disclosure, Transition } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import { useState } from "react";
import { useLang } from "src/lib/i18n";
import LangInMenu from "../lang-in-menu";
import StoreButton from "../store-button";

interface MobileHeaderProps {
  initTextWhite: boolean;
  opacity: number;
}
export function MobileHeader({
  initTextWhite,
  opacity,
}: MobileHeaderProps) {
  const [showMenu, setShowMenu] = useState(false);
  const backgroundColor = `rgba(255, 255, 255, ${opacity})`;
  const lang = useLang();
  return (
    <div className="flex h-screen w-full flex-col items-center justify-start">
      <div
        className="pointer-events-auto block w-full shrink-0 px-8 py-[20px] md:hidden"
        style={{
          backgroundColor: showMenu ? "#2CADE4" : backgroundColor,
        }}
      >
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
            <StoreButton inMenu={showMenu} showText={false} />
          </div>
        </div>
      </div>
      {showMenu ? (
        <div className="pointer-events-auto flex w-full grow flex-col items-center justify-start bg-[#2CADE4] px-8 py-[44px] text-[30px] font-bold leading-10 md:hidden">
          <Disclosure>
            {({ open }) => (
              <div
                className={`w-full shrink-0 rounded-[20px] pt-5 pb-6 ${open && "bg-white/20"} px-6`}
              >
                <Disclosure.Button className="!text-white flex w-full cursor-pointer items-center justify-between">
                  <span>{t`产品`}</span>
                  <ChevronDownIcon
                    className={`${open ? "rotate-180 transform" : ""} h-5 w-5`}
                  />
                </Disclosure.Button>
                <Transition
                  enter="transition duration-100 ease-out"
                  enterFrom="transform scale-95 opacity-0"
                  enterTo="transform scale-100 opacity-100"
                  leave="transition duration-75 ease-out"
                  leaveFrom="transform scale-100 opacity-100"
                  leaveTo="transform scale-95 opacity-0"
                >
                  <Disclosure.Panel className="mt-4 grid h-[184px] w-full grid-cols-2 gap-[14px]">
                    <a
                      href={`/${lang}/product/cocomate`}
                      className="flex h-full items-center justify-center rounded-lg bg-white/20 p-4"
                    >
                      <div className="flex size-full flex-col items-center justify-center gap-2">
                        <Image
                          width={120}
                          height={120}
                          src="/assets/product-icon/coco-mate-mobile.png"
                          alt="CocoMate"
                        />
                        <span className="text-center text-base font-normal text-white">
                          CocoMate
                        </span>
                      </div>
                    </a>
                    <a
                      href={`/${lang}/product/bubblepal`}
                      className="flex h-full items-center justify-center rounded-lg bg-white/20 p-4"
                    >
                      <div className="flex size-full flex-col items-center justify-center gap-2">
                        <Image
                          width={120}
                          height={120}
                          src="/assets/product-icon/bubble-pal.png"
                          alt="BubblePal"
                        />
                        <span className="text-center text-base font-normal text-white">
                          BubblePal
                        </span>
                      </div>
                    </a>
                  </Disclosure.Panel>
                </Transition>
              </div>
            )}
          </Disclosure>

          <a
            className="!text-white flex h-20 w-full shrink-0 items-center justify-start rounded-[20px] px-6"
            href={`/${lang}/application`}
          >
            <div>{t`应用下载`}</div>
          </a>
          <a
            className="!text-white flex h-20 w-full shrink-0 items-center justify-start rounded-[20px] px-6"
            href={`/${lang}/support`}
          >
            <div>{t`支持中心`}</div>
          </a>
          <div className="grow" />
          <LangInMenu />
        </div>
      ) : null}
    </div>
  );
}
