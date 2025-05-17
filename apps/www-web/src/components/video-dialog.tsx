"use client";

import { Dialog, Transition } from "@headlessui/react";
import Image from "next/image";
import { Fragment, useState } from "react";

import type { ReactElement } from "react";

interface ComponentProps {
  url: string;
  children: ReactElement;
}

export function VideoDialog({ url, children }: ComponentProps) {
  const [isOpen, setIsOpen] = useState(false);

  function closeModal() {
    setIsOpen(false);
  }

  return (
    <>
      <button
        className="cursor-pointer"
        onClick={() => {
          setIsOpen(true);
        }}
      >
        {children}
      </button>

      <Transition appear as={Fragment} show={isOpen}>
        <Dialog as="div" className="relative z-10" onClose={closeModal}>
          <Transition.Child
            as={Fragment}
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
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="max-h-5xl relative flex max-w-5xl bg-black transition-all">
                  <div
                    className="absolute right-[4px] top-[4px] z-30 flex cursor-pointer justify-end"
                    onClick={closeModal}
                  >
                    <Image
                      alt="close"
                      height={24}
                      src="/assets/close-white.svg"
                      width={24}
                    />
                  </div>
                  <video autoPlay={isOpen} src={url}>
                    <track default kind="captions" src="" />
                  </video>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}
