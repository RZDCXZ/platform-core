"use client";

import React, { useState } from "react";

// import Image from 'next/image';

import { EmailLoginForm } from "./email";
import { PhoneLoginForm } from "./phone";

import type { LoginData } from "src/app/[lang]/(palapp)/actions";
import type { Region } from "src/features/auth";

// const switchIcons = {
//   phone: '/assets/email.svg',
//   email: '/assets/phone.svg',
// };

type LoginFormMode = "phone" | "email";

interface PalappLoginProps {
  dict: any;
  lang: string;
  initialMode?: LoginFormMode;
  onLogin: (data: LoginData) => void;
  regions: Region[];
}

export function PalappLogin({
  dict,
  initialMode = "phone",
  onLogin,
  regions,
}: PalappLoginProps) {
  // form mode: phone | email
  // eslint-disable-next-line react/hook-use-state, @typescript-eslint/no-unnecessary-condition -- 初始模式暂时不需要更改
  const [mode] = useState(initialMode || "phone");
  // const toggleMode = () => {
  //   setMode((oldValue) => (oldValue === "phone" ? "email" : "phone"));
  // };

  return (
    <div className="mt-[32px]">
      {mode === "phone" && (
        <PhoneLoginForm dict={dict} onLogin={onLogin} regions={regions} />
      )}
      {mode === "email" && <EmailLoginForm dict={dict} onLogin={onLogin} />}

      {/* <section className="w-full mt-[24px]">
        <p className="flex flex-row items-center gap-x-[10px] text-[13px] leading-[18px] before:grow before:h-px before:bg-[#D4D4D4] after:grow after:h-px after:bg-[#D4D4D4]">
          {dict['or login with']}
        </p>
        <button
          className="flex justify-center items-center mt-[16px] mx-auto w-[52px] h-[52px] rounded-full bg-[#F5F6F8]"
          onClick={toggleMode}
        >
          <Image src={switchIcons[mode]} alt="switch" width={32} height={32} />
        </button>
      </section> */}
    </div>
  );
}
