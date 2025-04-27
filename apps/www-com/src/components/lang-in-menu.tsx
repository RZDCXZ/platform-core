"use client";

import { Fragment, useState } from "react";

import { Dialog, Transition } from "@headlessui/react";
import Image from "next/image";

export default function LangInMenu({ lang }: { lang: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        className="shrink-0 w-full h-12 border border-white rounded-full flex justify-center items-center space-x-1 text-sm leading-5"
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
          {lang === "zh" ? "简体中文" : "English"}
        </span>
      </button>

      <Transition appear as={Fragment} show={isOpen}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => {
            setIsOpen(false);
          }}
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
            <div className="fixed inset-0 bg-transparent" />
          </Transition.Child>
          <div className="fixed bottom-0 w-screen">
            <div className="flex w-full items-center justify-center text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 h-0"
                enterTo="opacity-100 h-full"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 h-full"
                leaveTo="opacity-0 h-0"
              >
                <Dialog.Panel className="transform overflow-hidden bg-white text-[#2D2B31] text-sm leading-5 shadow-xl py-4 px-[18px] transition-all flex flex-col justify-start items-center space-x-2 h-[152px] w-full rounded-tl-[20px] rounded-tr-[20px]">
                  <a
                    className="w-full h-14 rounded-[12px] hover:bg-[#EFEFEF] hover:text-[#2D2B31] flex justify-center items-center text-center"
                    href="/en"
                  >
                    English
                  </a>
                  <a
                    className="w-full h-14 rounded-[12px] hover:bg-[#EFEFEF] hover:text-[#2D2B31] flex justify-center items-center text-center"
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
