"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, type JSX } from "react";

import { CheckRounded as CheckRoundedIcon, Close as CloseIcon } from "../icons";

export interface TikTokLinkDialogProps {
  isShow: boolean;
  onClose: () => void;
  token: string;
}

export function TikTokLinkDialog({
  isShow,
  onClose,
  token,
}: TikTokLinkDialogProps): JSX.Element {
  return (
    <Transition appear as={Fragment as any} show={isShow}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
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

        <div className="fixed bottom-0 h-[228px] w-full rounded-t-2xl bg-[#f1f1f1] p-4">
          <Transition.Child
            as={Fragment as any}
            enter="ease-out duration-300"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Dialog.Panel className="relative flex size-full flex-col items-center justify-start text-black transition-all">
              <div className="absolute right-0 top-0 z-10 size-6">
                <CloseIcon
                  className="size-6 cursor-pointer text-[#2D2B31]"
                  onClick={onClose}
                />
              </div>
              <div className="flex h-6 w-full items-center justify-center">
                <div className="size-6">
                  <CheckRoundedIcon className="size-6 text-[#05CD99]" />
                </div>
                <div className="w-1" />
                <p className="text-base font-bold leading-6">
                  链接已复制，打开抖音去看看吧
                </p>
              </div>
              <div className="h-4" />
              <textarea
                className="h-32 w-full max-w-[366px] rounded-[20px] border-none bg-white p-4 text-start text-[#999999] disabled:text-[#999999]"
                disabled
                value={token}
              />
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  );
}
