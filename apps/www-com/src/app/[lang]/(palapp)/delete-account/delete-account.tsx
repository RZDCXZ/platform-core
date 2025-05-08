"use client";

import Image from "next/image";
import React, { useState } from "react";
import { PalappLogin } from "src/components/palapp/login";

import { DeleteComplete } from "./complete";
import { DeleteMe } from "./delete";

import type { LoginData } from "../actions";
import type { Region } from "src/features/auth";

interface DeleteAccountProps {
  lang: string;
  dict: any;
  regions: Region[];
}

export default function DeleteAccount({
  lang,
  dict,
  regions,
}: DeleteAccountProps) {
  const [stage, setStage] = useState<"login" | "delete" | "complete">("login");
  const [token, setToken] = useState<string>("");
  const [key, setKey] = useState<string>("");
  const [myInfo, setMyInfo] = useState<Record<string, any>>({
    phone: "",
  });

  const onLogin = (data: LoginData) => {
    const { token: loginToken, key: loginKey, user } = data;

    setToken(loginToken);
    setKey(loginKey);
    setMyInfo(user);
    setStage("delete");
  };

  const onLogout = () => {
    setToken("");
    setKey("");
    setStage("login");
  };

  const onDeleteMe = () => {
    setToken("");
    setKey("");
    setStage("complete");
  };

  if (stage === "login") {
    return (
      <div className="mx-auto max-w-[480px]">
        <Image
          alt="logo"
          className="mx-auto mt-[78px]"
          height={24}
          src="/assets/logo.svg"
          width={110}
        />
        <PalappLogin
          dict={dict}
          lang={lang}
          onLogin={onLogin}
          regions={regions}
        />
      </div>
    );
  }

  if (stage === "delete") {
    return (
      <DeleteMe
        dict={dict}
        myInfo={myInfo}
        onDeleteMe={onDeleteMe}
        onLogout={onLogout}
        sessionKey={key}
        token={token}
      />
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 历史遗留问题
  if (stage === "complete") {
    return <DeleteComplete dict={dict} />;
  }
}
