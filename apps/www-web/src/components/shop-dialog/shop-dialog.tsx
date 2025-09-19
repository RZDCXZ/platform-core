"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState, type JSX } from "react";

import { ShopDialogDesktop } from "./shop-dialog-desktop";
import { ShopDialogMobile } from "./shop-dialog-mobile";
import { TikTokLinkDialog } from "./tiktok-link-dialog";

type DisplayMode = "desktop" | "mobile" | "both";

export interface ShopDialogProps {
  isShow: boolean;
  onClose: () => void;
  qrImgList?: string[];
  labelImgList?: string[];
  linkList?: string[];
  desktopClassName?: string;
  mobileClassName?: string;
  displayMode?: DisplayMode;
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
  const [isShowLink, setIsShowLink] = useState(false);
  const token = linkList?.[1] || "";

  const showDesktop = displayMode === "desktop" || displayMode === "both";
  const showMobile = displayMode === "mobile" || displayMode === "both";

  const handleShowTikTokLink = () => {
    setIsShowLink(true);
  };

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

          {showDesktop && qrImgList ? (
            <ShopDialogDesktop
              className={desktopClassName}
              onClose={onClose}
              qrImgList={qrImgList}
            />
          ) : null}

          {showMobile && labelImgList && linkList ? (
            <ShopDialogMobile
              className={mobileClassName}
              labelImgList={labelImgList}
              linkList={linkList}
              onClose={onClose}
              onShowTikTokLink={handleShowTikTokLink}
            />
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
