"use client";

import React from "react";

import { ArrowLeftIcon, CheckIcon } from "@heroicons/react/20/solid";

interface InvitationProps {
  dict: any;
  onBack: () => void;
}

export function InvitationComplete({ dict, onBack }: InvitationProps) {
  return (
    <div>
      <div className="h-[44px] fixed top-[24px]" onClick={onBack}>
        <ArrowLeftIcon className="w-[32px] h-[32px]" />
      </div>
      <div className="fixed top-1/2 left-1/2  -translate-y-1/2  -translate-x-1/2">
        <div className="flex justify-center items-end pb-[25px]">
          <div className="w-[100px] h-[100px] border-[8px] border-[#94CBFF] rounded-full flex justify-center items-center justify-items-center">
            <div className="w-[70px] h-[70px] bg-[#94CBFF] rounded-full flex justify-center items-center justify-items-center">
              <CheckIcon className="text-white w-[32px] h-[32px]" />
            </div>
          </div>
        </div>
        <div className="w-full flex justify-center items-start  text-[#D0D0D1]">
          <div className="w-[100px] text-center">{dict["Completed!"]}</div>
        </div>
      </div>
    </div>
  );
}
