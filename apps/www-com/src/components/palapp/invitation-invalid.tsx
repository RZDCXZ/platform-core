"use client";

import React from "react";

import Image from "next/image";

export function InvitationInvalid({ dict }: { dict: any }) {
  return (
    <div className="fixed top-1/2 left-1/2  -translate-y-1/2  -translate-x-1/2">
      <div className="flex justify-center items-end pb-[25px]">
        <Image
          alt={dict["Opps! Invitation has expired!"]}
          height={192}
          src="/assets/invalid.svg"
          width={177}
        />
      </div>
      <div className="text-center text-[#D0D0D1]">
        {dict["Opps! Invitation has expired!"]}
      </div>
    </div>
  );
}
