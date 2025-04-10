/* eslint-disable react/no-array-index-key -- index can be used */
"use client";

import { Fragment, useState } from "react";

import { Dialog, Transition } from "@headlessui/react";
import { useCopyToClipboard } from "react-use";

import { Return as ReturnFonts } from "../components/art-fonts";
import {
  CheckRounded as CheckRoundedIcon,
  Close as CloseIcon,
} from "../components/icons";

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
  const [_, copyToClipboard] = useCopyToClipboard();
  const [isShowLink, setIsShowLink] = useState(false);
  const token = linkList?.[1] || "";

  const showDesktop = displayMode === "desktop" || displayMode === "both";
  const showMobile = displayMode === "mobile" || displayMode === "both";

  return (
    <>
      <Transition appear as={Fragment} show={isShow}>
        <Dialog as="div" className="ui-relative ui-z-50" onClose={onClose}>
          <Transition.Child
            as={Fragment}
            enter="ui-ease-out ui-duration-300"
            enterFrom="ui-opacity-0"
            enterTo="ui-opacity-100"
            leave="ui-ease-in ui-duration-200"
            leaveFrom="ui-opacity-100"
            leaveTo="ui-opacity-0"
          >
            <div className="ui-fixed ui-inset-0 ui-bg-black/25" />
          </Transition.Child>

          {showDesktop ? (
            <div className={desktopClassName}>
              <div className="ui-fixed ui-inset-0 ui-overflow-y-auto">
                <div className="ui-flex ui-min-h-full ui-items-center ui-justify-center ui-p-4 ui-text-center">
                  <Transition.Child
                    as={Fragment}
                    enter="ui-ease-out ui-duration-300"
                    enterFrom="ui-opacity-0 ui-scale-95"
                    enterTo="ui-opacity-100 ui-scale-100"
                    leave="ui-ease-in ui-duration-200"
                    leaveFrom="ui-opacity-100 ui-scale-100"
                    leaveTo="ui-opacity-0 ui-scale-95"
                  >
                    <Dialog.Panel className="ui-transform ui-overflow-hidden ui-rounded-[20px] ui-bg-[#f1f1f1] ui-text-black ui-shadow-xl ui-transition-all ui-w-[720px] ui-max-w-[95vw] ui-p-6">
                      <div className="ui-w-full ui-flex ui-justify-end ui-cursor-pointer">
                        <CloseIcon
                          className="ui-text-[#2D2B31] ui-w-6 ui-h-6"
                          onClick={onClose}
                        />
                      </div>
                      <div className="ui-w-full ui-flex ui-flex-wrap ui-justify-center ui-items-center ui-gap-4">
                        {qrImgList?.map((img, index) => (
                          <div
                            className="ui-h-[200px] ui-w-[184px]"
                            key={index}
                          >
                            <img
                              alt="qrcode"
                              className="ui-w-full ui-h-full ui-object-contain"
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
                as={Fragment}
                enter="ui-ease-out ui-duration-300"
                enterFrom="ui-opacity-0 ui-translate-y-full"
                enterTo="ui-opacity-100 ui-translate-y-0"
                leave="ui-ease-in ui-duration-200"
                leaveFrom="ui-opacity-100 ui-translate-y-0"
                leaveTo="ui-opacity-0 ui-translate-y-full"
              >
                <Dialog.Panel className="ui-fixed ui-bottom-10 ui-left-1/2 -ui-translate-x-1/2 ui-w-[300px] ui-max-w-[90vw] ui-text-black ui-transition-all">
                  <div className="ui-w-full ui-h-[216px] ui-bg-white ui-rounded-2xl ui-p-4 ui-flex ui-flex-col ui-justify-center ui-items-center ui-space-y-2">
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
                            className="ui-w-[270px] ui-h-[57px] ui-cursor-pointer"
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
                            className="ui-w-[270px] ui-h-[57px]"
                            src={img}
                          />
                        </a>
                      ),
                    )}
                  </div>
                  <div className="ui-h-4" />
                  <button
                    className="ui-w-full ui-h-14 ui-bg-black ui-rounded-full ui-flex ui-justify-center ui-items-center ui-cursor-pointer"
                    onClick={onClose}
                    type="button"
                  >
                    <ReturnFonts className="ui-w-[41px] ui-h-[20px]" />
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
    <Transition appear as={Fragment} show={isShow}>
      <Dialog as="div" className="ui-relative ui-z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ui-ease-out ui-duration-300"
          enterFrom="ui-opacity-0"
          enterTo="ui-opacity-100"
          leave="ui-ease-in ui-duration-200"
          leaveFrom="ui-opacity-100"
          leaveTo="ui-opacity-0"
        >
          <div className="ui-fixed ui-inset-0 ui-bg-black/25" />
        </Transition.Child>

        <div className="ui-fixed ui-bottom-0 ui-bg-[#f1f1f1] ui-w-full ui-h-[228px] ui-p-4 ui-rounded-tl-2xl ui-rounded-tr-2xl">
          <Transition.Child
            as={Fragment}
            enter="ui-ease-out ui-duration-300"
            enterFrom="ui-opacity-0 ui-scale-95"
            enterTo="ui-opacity-100 ui-scale-100"
            leave="ui-ease-in ui-duration-200"
            leaveFrom="ui-opacity-100 ui-scale-100"
            leaveTo="ui-opacity-0 ui-scale-95"
          >
            <Dialog.Panel className="ui-text-black ui-transition-all ui-w-full ui-h-full ui-flex ui-flex-col ui-justify-start ui-items-center ui-relative">
              <div className="ui-absolute ui-top-0 ui-right-0 ui-w-6 ui-h-6 ui-z-10">
                <CloseIcon
                  className="ui-text-[#2D2B31] ui-w-6 ui-h-6 ui-cursor-pointer"
                  onClick={onClose}
                />
              </div>
              <div className="ui-w-full ui-h-6 ui-flex ui-justify-center ui-items-center">
                <div className="ui-w-6 ui-h-6">
                  <CheckRoundedIcon className="ui-text-[#05CD99] ui-w-6 ui-h-6" />
                </div>
                <div className="ui-w-1" />
                <p className="ui-font-bold ui-text-base ui-leading-6">
                  链接已复制，打开抖音去看看吧
                </p>
              </div>
              <div className="ui-h-4" />
              <textarea
                className="ui-w-full ui-max-w-[366px] ui-h-32 ui-rounded-[20px] ui-bg-white ui-p-4 ui-text-[#999999] disabled:ui-text-[#999999] ui-text-start ui-border-none"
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
