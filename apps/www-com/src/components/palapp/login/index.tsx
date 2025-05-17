"use client";

import Image from "next/image";
import React, { useState } from "react";

import { EmailLoginForm } from "./email";
import { PhoneLoginForm } from "./phone";

import type { LoginData } from "src/app/[lang]/(palapp)/actions";
import type { Region } from "src/features/auth";

const switchIcons = {
  phone: "/assets/email.svg",
  email: "/assets/phone.svg",
};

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
  initialMode = "email",
  onLogin,
  regions,
}: PalappLoginProps) {
  // form mode: phone | email
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 历史遗留问题
  const [mode, setMode] = useState(initialMode || "phone");
  const toggleMode = () => {
    setMode((oldValue) => (oldValue === "phone" ? "email" : "phone"));
  };

  return (
    <div className="mt-[32px]">
      {mode === "phone" && (
        <PhoneLoginForm dict={dict} onLogin={onLogin} regions={regions} />
      )}
      {mode === "email" && <EmailLoginForm dict={dict} onLogin={onLogin} />}

      <section className="mt-[24px] w-full">
        <p className="flex flex-row items-center gap-x-[10px] text-[13px] leading-[18px] before:h-px before:grow before:bg-[#D4D4D4] after:h-px after:grow after:bg-[#D4D4D4]">
          {dict["or login with"]}
        </p>
        <button
          className="mx-auto mt-[16px] flex size-[52px] items-center justify-center rounded-full bg-[#F5F6F8]"
          onClick={toggleMode}
        >
          <Image alt="switch" height={32} src={switchIcons[mode]} width={32} />
        </button>
      </section>
    </div>
  );
}
