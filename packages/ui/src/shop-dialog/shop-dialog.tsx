/* eslint-disable react/no-array-index-key -- index can be used */
"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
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
  const [, copyToClipboard] = useCopyToClipboard();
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
                    <Dialog.Panel className="ui-w-[720px] ui-max-w-[95vw] ui-transform ui-overflow-hidden ui-rounded-[20px] ui-bg-[#f1f1f1] ui-p-6 ui-text-black ui-shadow-xl ui-transition-all">
                      <div className="ui-flex ui-w-full ui-cursor-pointer ui-justify-end">
                        <CloseIcon
                          className="ui-size-6 ui-text-[#2D2B31]"
                          onClick={onClose}
                        />
                      </div>
                      <div className="ui-flex ui-w-full ui-flex-wrap ui-items-center ui-justify-center ui-gap-4">
                        {qrImgList?.map((img, index) => (
                          <div
                            className="ui-h-[200px] ui-w-[184px]"
                            key={index}
                          >
                            <img
                              alt="qrcode"
                              className="ui-size-full ui-object-contain"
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
                <Dialog.Panel className="ui-fixed ui-bottom-10 ui-left-1/2 ui-w-[300px] ui-max-w-[90vw] -ui-translate-x-1/2 ui-text-black ui-transition-all">
                  <div className="ui-flex ui-h-[216px] ui-w-full ui-flex-col ui-items-center ui-justify-center ui-space-y-2 ui-rounded-2xl ui-bg-white ui-p-4">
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
                            className="ui-h-[57px] ui-w-[270px] ui-cursor-pointer"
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
                            className="ui-h-[57px] ui-w-[270px]"
                            src={img}
                          />
                        </a>
                      ),
                    )}
                  </div>
                  <div className="ui-h-4" />
                  <button
                    className="ui-flex ui-h-14 ui-w-full ui-cursor-pointer ui-items-center ui-justify-center ui-rounded-full ui-bg-black"
                    onClick={onClose}
                    type="button"
                  >
                    <ReturnFonts className="ui-h-[20px] ui-w-[41px]" />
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

        <div className="ui-fixed ui-bottom-0 ui-h-[228px] ui-w-full ui-rounded-t-2xl ui-bg-[#f1f1f1] ui-p-4">
          <Transition.Child
            as={Fragment}
            enter="ui-ease-out ui-duration-300"
            enterFrom="ui-opacity-0 ui-scale-95"
            enterTo="ui-opacity-100 ui-scale-100"
            leave="ui-ease-in ui-duration-200"
            leaveFrom="ui-opacity-100 ui-scale-100"
            leaveTo="ui-opacity-0 ui-scale-95"
          >
            <Dialog.Panel className="ui-relative ui-flex ui-size-full ui-flex-col ui-items-center ui-justify-start ui-text-black ui-transition-all">
              <div className="ui-absolute ui-right-0 ui-top-0 ui-z-10 ui-size-6">
                <CloseIcon
                  className="ui-size-6 ui-cursor-pointer ui-text-[#2D2B31]"
                  onClick={onClose}
                />
              </div>
              <div className="ui-flex ui-h-6 ui-w-full ui-items-center ui-justify-center">
                <div className="ui-size-6">
                  <CheckRoundedIcon className="ui-size-6 ui-text-[#05CD99]" />
                </div>
                <div className="ui-w-1" />
                <p className="ui-text-base ui-font-bold ui-leading-6">
                  链接已复制，打开抖音去看看吧
                </p>
              </div>
              <div className="ui-h-4" />
              <textarea
                className="ui-h-32 ui-w-full ui-max-w-[366px] ui-rounded-[20px] ui-border-none ui-bg-white ui-p-4 ui-text-start ui-text-[#999999] disabled:ui-text-[#999999]"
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
