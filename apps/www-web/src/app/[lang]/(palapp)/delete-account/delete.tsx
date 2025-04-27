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
    <div className="max-w-[320px] mx-auto mt-[140px] text-[16px] leading-6">
      <p>{dict.hi},</p>
      <p>
        {dict.user}: {name}
        {name ? `(${account})` : account}
      </p>
      <button
        className="w-full h-[64px] mt-[40px] bg-[#94CBFF] text-white rounded-full disabled:bg-[#B8DCFF]"
        disabled={pending}
        onClick={handleDeleteMe}
      >
        {dict["Delete my account"]}
      </button>
      <button
        className="block h-[42px] fixed top-[24px] right-[24px] px-2 text-[#15bffb]"
        onClick={handleLogout}
      >
        {dict.logout}
      </button>
    </div>
  );
}
