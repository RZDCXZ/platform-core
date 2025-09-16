"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { DESKTOP_MID_WIDTH, MOBILE_MAX_WIDTH } from "src/config";
import { useSubscribe, useWindowSizeContext } from "src/contexts";

import { CreateLeadsDto } from "src/features/home";
import { HomeSubscriptionDialogDesktop } from "./subscription-dialog-desktop";
import { HomeSubscriptionDialogMobile } from "./subscription-dialog-mobile";

interface HomeSubscriptionDialogProps {
  doPost: (body: CreateLeadsDto) => Promise<boolean>;
}

export function HomeSubscriptionDialog({
  doPost,
}: HomeSubscriptionDialogProps) {
  const { setIsPrompt } = useSubscribe();
  const [isShow, setIsShow] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const hasClosedRef = useRef(false);
  const [scale, setScale] = useState(1);

  const { width } = useWindowSizeContext();

  useEffect(() => {
    let useScale = 1;
    if (width) {
      if (width <= MOBILE_MAX_WIDTH) {
        useScale = parseFloat((width / MOBILE_MAX_WIDTH).toFixed(2));
      } else if (width <= DESKTOP_MID_WIDTH) {
        useScale = parseFloat((width / DESKTOP_MID_WIDTH).toFixed(2));
      }
    }
    setScale(useScale);
  }, [width]);

  useEffect(() => {
    if (hasClosedRef.current) return;
    const timeout = setTimeout(() => {
      const email = localStorage.getItem("subscribe");
      if (email) {
        setIsRegister(true);

        setIsPrompt(true);
      } else {
        setIsShow(true);
      }
    }, 15000);
    return () => {
      clearTimeout(timeout);
    };
  }, [setIsPrompt]); // 只在组件挂载时执行一次

  const handleClose = () => {
    setIsShow(false);
    setIsPrompt(true);
    hasClosedRef.current = true;
  };

  return (
    <Transition appear as={Fragment as any} show={isShow}>
      <Dialog
        as="div"
        className="max-w-(--breakpoint-mobile) relative z-50 min-w-[320px]"
        onClose={handleClose}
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
          <div className="fixed inset-0 bg-black/25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              {width && width > MOBILE_MAX_WIDTH ? (
                <HomeSubscriptionDialogDesktop
                  doPost={doPost}
                  handleClose={handleClose}
                  isRegister={isRegister}
                  scale={scale}
                  setIsRegister={setIsRegister}
                />
              ) : (
                <HomeSubscriptionDialogMobile
                  doPost={doPost}
                  handleClose={handleClose}
                  isRegister={isRegister}
                  scale={scale}
                  setIsRegister={setIsRegister}
                />
              )}
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
