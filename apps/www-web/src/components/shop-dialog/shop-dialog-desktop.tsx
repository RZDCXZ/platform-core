/* eslint-disable @next/next/no-img-element -- allow img*/

"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, type JSX } from "react";

import { Close as CloseIcon } from "../icons";

export interface ShopDialogDesktopProps {
  onClose: () => void;
  qrImgList: string[];
  className?: string;
}

export function ShopDialogDesktop({
  onClose,
  qrImgList,
  className,
}: ShopDialogDesktopProps): JSX.Element {
  return (
    <div className={className}>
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
            <Dialog.Panel className="w-[720px] max-w-[95vw] overflow-hidden rounded-[20px] bg-[#f1f1f1] p-6 text-black shadow-xl transition-all">
              <div className="flex w-full cursor-pointer justify-end">
                <CloseIcon
                  className="size-6 text-[#2D2B31]"
                  onClick={onClose}
                />
              </div>
              <div className="flex w-full flex-wrap items-center justify-center gap-4">
                {qrImgList.map((img, index) => (
                  <div className="h-[200px] w-[184px]" key={index}>
                    <img
                      alt="qrcode"
                      className="size-full object-contain"
                      src={img}
                    />
                  </div>
                ))}
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </div>
    </div>
  );
}
