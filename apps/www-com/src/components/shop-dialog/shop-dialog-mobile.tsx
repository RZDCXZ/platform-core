/* eslint-disable @next/next/no-img-element -- allow img*/

"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, type JSX } from "react";
import { useCopyToClipboard } from "react-use";

import { Return as ReturnFonts } from "../art-fonts";

export interface ShopDialogMobileProps {
  onClose: () => void;
  labelImgList: string[];
  linkList: string[];
  className?: string;
  onShowTikTokLink: () => void;
}

export function ShopDialogMobile({
  onClose,
  labelImgList,
  linkList,
  className,
  onShowTikTokLink,
}: ShopDialogMobileProps): JSX.Element {
  const [, copyToClipboard] = useCopyToClipboard();

  const handleTikTokClick = () => {
    const token = linkList[1] || "";
    onClose();
    onShowTikTokLink();
    copyToClipboard(token);
  };

  return (
    <div className={className}>
      <Transition.Child
        as={Fragment as any}
        enter="ease-out duration-300"
        enterFrom="opacity-0 translate-y-full"
        enterTo="opacity-100 translate-y-0"
        leave="ease-in duration-200"
        leaveFrom="opacity-100 translate-y-0"
        leaveTo="opacity-0 translate-y-full"
      >
        <Dialog.Panel className="fixed bottom-10 left-1/2 w-[300px] max-w-[90vw] -translate-x-1/2 text-black transition-all">
          <div className="flex h-[216px] w-full flex-col items-center justify-center space-y-2 rounded-2xl bg-white p-4">
            {labelImgList.map((img, index) =>
              index === 1 ? (
                <button key={index} onClick={handleTikTokClick} type="button">
                  <img
                    alt="shoplabel"
                    className="h-[57px] w-[270px] cursor-pointer"
                    src={img}
                  />
                </button>
              ) : (
                <a
                  href={linkList[index]}
                  key={index}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <img
                    alt="shoplabel"
                    className="h-[57px] w-[270px]"
                    src={img}
                  />
                </a>
              ),
            )}
          </div>
          <div className="h-4" />
          <button
            className="flex h-14 w-full cursor-pointer items-center justify-center rounded-full bg-black"
            onClick={onClose}
            type="button"
          >
            <ReturnFonts className="h-[20px] w-[41px]" />
          </button>
        </Dialog.Panel>
      </Transition.Child>
    </div>
  );
}
