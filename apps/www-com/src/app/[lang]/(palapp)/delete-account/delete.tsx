/* eslint-disable @typescript-eslint/no-unsafe-return -- 历史遗留问题 */
/* eslint-disable @typescript-eslint/no-unsafe-call -- 历史遗留问题 */
import React, { useState } from "react";
import { deleteMeAction, logoutAction } from "src/app/[lang]/(palapp)/actions";

interface DeleteMeProps {
  dict: any;
  token: string;
  sessionKey: string;
  myInfo: any;
  onDeleteMe: () => void;
  onLogout: () => void;
}

export function DeleteMe({
  dict,
  token,
  sessionKey,
  myInfo,
  onDeleteMe,
  onLogout,
}: DeleteMeProps) {
  const [pending, setPending] = useState(false);

  const maskPhone = () => {
    const { phone } = myInfo;
    const length = phone.length;

    if (phone.length <= 6) {
      return phone;
    }

    if (length <= 10) {
      return [
        phone.slice(0, 3),
        Array(length - 6)
          .fill("*")
          .join(""),
        phone.slice(length - 4, length - 1),
      ].join("");
    }

    return [
      phone.slice(0, 3),
      "****",
      phone.slice(length - 5, length - 1),
    ].join("");
  };

  const handleDeleteMe = async () => {
    if (pending) {
      return;
    }

    setPending(true);

    await deleteMeAction({
      token,
    });

    setPending(false);
    onDeleteMe();
  };

  const handleLogout = async () => {
    await logoutAction({
      token,
      key: sessionKey,
    });

    onLogout();
  };

  // user display name: nickname or username
  const name = myInfo.nickname || myInfo.username || "";

  // account display text: phone or email
  let account = myInfo.email || "";
  if (myInfo.phone) {
    account = maskPhone();
  }

  return (
    <div className="mx-auto mt-[140px] max-w-[320px] text-[16px] leading-6">
      <p>{dict.hi},</p>
      <p>
        {dict.user}: {name}
        {name ? `(${account})` : account}
      </p>
      <button
        className="mt-[40px] h-[64px] w-full rounded-full bg-[#94CBFF] text-white disabled:bg-[#B8DCFF]"
        disabled={pending}
        onClick={handleDeleteMe}
      >
        {dict["Delete my account"]}
      </button>
      <button
        className="fixed right-[24px] top-[24px] block h-[42px] px-2 text-[#15bffb]"
        onClick={handleLogout}
      >
        {dict.logout}
      </button>
    </div>
  );
}
