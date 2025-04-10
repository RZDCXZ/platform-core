import React from "react";

import { CheckIcon } from "@heroicons/react/20/solid";

interface DeleteProps {
  dict: any;
}

export function DeleteComplete({ dict }: DeleteProps) {
  return (
    <div>
      <div className="fixed top-1/2 left-1/2  -translate-y-1/2  -translate-x-1/2">
        <div className="flex justify-center items-end pb-[25px]">
          <div className="w-[100px] h-[100px] border-[8px] border-[#94CBFF] rounded-full flex justify-center items-center justify-items-center">
            <div className="w-[70px] h-[70px] bg-[#94CBFF] rounded-full flex justify-center items-center justify-items-center">
              <CheckIcon className="text-white w-[32px] h-[32px]" />
            </div>
          </div>
        </div>
        <div className="w-full flex justify-center items-start  text-[#D0D0D1]">
          <div className="w-[160px] text-center">{dict["Account deleted"]}</div>
        </div>
      </div>
    </div>
  );
}
