"use client";

import { Dialog, Transition } from "@headlessui/react";
import Image from "next/image";
import { Fragment, useState } from "react";
import { LANGUAGES, useLang } from "src/lib/i18n";

export default function LangInMenu() {
  const lang = useLang();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        className="flex h-12 w-full shrink-0 items-center justify-center space-x-1 rounded-full border border-white text-sm leading-5"
        onClick={() => {
          setIsOpen(true);
        }}
      >
        <Image
          alt="language"
          height={24}
          src="/assets/global-white.svg"
          width={24}
        />
        <span className="text-white">
          {lang === LANGUAGES.ZH ? "简体中文" : "English"}
        </span>
      </button>

      <Transition appear as={Fragment as any} show={isOpen}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => {
            setIsOpen(false);
          }}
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
            <div className="fixed inset-0 bg-transparent" />
          </Transition.Child>
          <div className="fixed bottom-0 w-screen">
            <div className="flex w-full items-center justify-center text-center">
              <Transition.Child
                as={Fragment as any}
                enter="ease-out duration-300"
                enterFrom="opacity-0 h-0"
                enterTo="opacity-100 h-full"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 h-full"
                leaveTo="opacity-0 h-0"
              >
                <Dialog.Panel className="flex h-[152px] w-full flex-col items-center justify-start space-x-2 overflow-hidden rounded-t-[20px] bg-white px-[18px] py-4 text-sm leading-5 text-[#2D2B31] shadow-xl transition-all">
                  {/*eslint-disable-next-line @next/next/no-html-link-for-pages -- disable rule for next line*/}
                  <a
                    className="flex h-14 w-full items-center justify-center rounded-[12px] text-center hover:bg-[#EFEFEF] hover:text-[#2D2B31]"
                    href="/en"
                  >
                    English
                  </a>
                  {/*eslint-disable-next-line @next/next/no-html-link-for-pages -- disable rule for next line*/}
                  <a
                    className="flex h-14 w-full items-center justify-center rounded-[12px] text-center hover:bg-[#EFEFEF] hover:text-[#2D2B31]"
                    href="/zh"
                  >
                    简体中文
                  </a>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}
