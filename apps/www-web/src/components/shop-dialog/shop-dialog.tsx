/* eslint-disable @next/next/no-img-element -- allow img*/
/* eslint-disable react/no-array-index-key -- index can be used */
"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState, type JSX } from "react";
import { useCopyToClipboard } from "react-use";

import { Return as ReturnFonts } from "../art-fonts";
import { CheckRounded as CheckRoundedIcon, Close as CloseIcon } from "../icons";

type DisplayMode = "desktop" | "mobile" | "both";

interface ShopDialogProps {
  isShow: boolean;
  onClose: () => void;
  qrImgList?: string[];
  labelImgList?: string[];
  linkList?: string[];
  desktopClassName?: string;
  mobileClassName?: string;
  displayMode?: DisplayMode;
}

interface DesktopShopDialogProps {
  isShow: boolean;
  onClose: () => void;
  qrImgList: string[];
}

interface MobileShopDialogProps {
  isShow: boolean;
  onClose: () => void;
  labelImgList: string[];
  linkList: string[];
}

interface TikTokLinkDialogProps {
  isShow: boolean;
  onClose: () => void;
  token: string;
}

export function ShopDialog({
  isShow,
  onClose,
  qrImgList,
  labelImgList,
  linkList,
  desktopClassName,
  mobileClassName,
  displayMode = "both",
}: ShopDialogProps): JSX.Element {
  const [, copyToClipboard] = useCopyToClipboard();
  const [isShowLink, setIsShowLink] = useState(false);
  const token = linkList?.[1] || "";

  const showDesktop = displayMode === "desktop" || displayMode === "both";
  const showMobile = displayMode === "mobile" || displayMode === "both";

  return (
    <>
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

          {showDesktop ? (
            <div className={desktopClassName}>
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
                        {qrImgList?.map((img, index) => (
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
          ) : null}

          {showMobile ? (
            <div className={mobileClassName}>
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
                    {labelImgList?.map((img, index) =>
                      index === 1 ? (
                        <button
                          key={index}
                          onClick={() => {
                            onClose();
                            setIsShowLink(true);
                            copyToClipboard(token);
                          }}
                          type="button"
                        >
                          <img
                            alt="shoplabel"
                            className="h-[57px] w-[270px] cursor-pointer"
                            src={img}
                          />
                        </button>
                      ) : (
                        <a
                          href={linkList?.[index]}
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
          ) : null}
        </Dialog>
      </Transition>

      {showMobile ? (
        <TikTokLinkDialog
          isShow={isShowLink}
          onClose={() => {
            setIsShowLink(false);
          }}
          token={token}
        />
      ) : null}
    </>
  );
}

export function DesktopShopDialog({
  isShow,
  onClose,
  qrImgList,
}: DesktopShopDialogProps): JSX.Element {
  return (
    <ShopDialog
      displayMode="desktop"
      isShow={isShow}
      onClose={onClose}
      qrImgList={qrImgList}
    />
  );
}

export function MobileShopDialog({
  isShow,
  onClose,
  labelImgList,
  linkList,
}: MobileShopDialogProps): JSX.Element {
  return (
    <ShopDialog
      displayMode="mobile"
      isShow={isShow}
      labelImgList={labelImgList}
      linkList={linkList}
      onClose={onClose}
    />
  );
}

function TikTokLinkDialog({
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
