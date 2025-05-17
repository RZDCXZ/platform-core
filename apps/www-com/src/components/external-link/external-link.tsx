/* eslint-disable tailwindcss/migration-from-tailwind-2 -- 历史遗留问题 */
"use client";

import { Dialog } from "@headlessui/react";
import Image from "next/image";
import { useState } from "react";

import type { MouseEvent, ReactNode } from "react";

interface ExternalLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

const isWeChatBrowser = (): boolean => {
  const ua = navigator.userAgent.toLowerCase();
  return ua.includes("micromessenger");
};

export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  const [showOverlay, setShowOverlay] = useState(false);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isWeChatBrowser()) {
      e.preventDefault(); // 阻止默认跳转行为
      setShowOverlay(true); // 显示遮罩层
    }
  };

  return (
    <>
      <a className={className} href={href} onClick={handleClick}>
        {children}
      </a>
      <Dialog
        className="relative z-50"
        onClose={() => {
          setShowOverlay(false);
        }}
        open={showOverlay}
      >
        <div className="fixed inset-0 h-screen w-screen bg-black bg-opacity-70">
          <Dialog.Panel>
            <div className="flex justify-end">
              <Image
                alt="leave_wechat"
                height={150}
                src="/assets/leave_wechat.png"
                width={250}
              />
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </>
  );
}
