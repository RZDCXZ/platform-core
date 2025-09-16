"use client";

import Image from "next/image";
import React, { useState } from "react";
import { InvitationRelationship } from "src/components/palapp/invitation-relationship";
import { PalappLogin } from "src/components/palapp/login";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { InvitationComplete } from "./invitation-complete";

import type { LoginData } from "src/app/[lang]/(palapp)/actions";
import type { Region } from "src/features/auth";
import type {
  AcceptInviteVdFamilyMemberData as AcceptInviteVdFamilyMemberRequest,
  PalAppInvitation,
} from "src/features/palapp";

interface InvitationProps {
  dict: any;
  invitation: PalAppInvitation;
  onAccept: (
    authToken: string,
    req: AcceptInviteVdFamilyMemberRequest,
  ) => Promise<boolean>;
  regions: Region[];
}

export function Invitation({
  dict,
  invitation,
  onAccept,
  regions,
}: InvitationProps) {
  const lang = useLang();
  const [stage, setStage] = useState<"login" | "relationship" | "complete">(
    "login",
  );
  const [token, setToken] = useState<string>("");

  const onLogin = (data: LoginData) => {
    const { token: loginToken } = data;

    setStage("relationship");
    setToken(loginToken);
  };

  const handleAccept = async (req: AcceptInviteVdFamilyMemberRequest) => {
    const res = await onAccept(token, req);
    if (res) {
      setStage("complete");
    }
    return res;
  };

  const { vdAvatar, vdChildName, creatorName, vdName } = invitation;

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
        <Image
          alt={`${vdChildName}${dict["'s"]} BubblePal`}
          className="mx-auto mt-[64px] rounded-lg"
          height={96}
          src={vdAvatar}
          width={96}
        />
        <div className="mx-auto mt-[24px] w-[320px] text-center text-[22px] leading-[28px]">
          <div>{`${creatorName}${dict["invites you to share"]}`}</div>
          <div>
            {vdChildName ? (
              <span className="text-[#94CBFF]">{vdChildName}</span>
            ) : null}
            {vdChildName ? (
              <span className={lang === LANGUAGES.EN ? "text-[#94CBFF]" : ""}>
                {dict["'s"]}
              </span>
            ) : null}
            <span>{vdName || "BubblePal"}</span>
          </div>
        </div>
        <PalappLogin
          dict={dict}
          onLogin={onLogin}
          regions={regions}
        />
      </div>
    );
  }
  if (stage === "relationship") {
    return (
      <InvitationRelationship
        dict={dict}
        invitation={invitation}
        onAccept={handleAccept}
        onBack={() => {
          setStage("login");
        }}
      />
    );
  }

  if (stage === "complete") {
    return (
      <InvitationComplete
        dict={dict}
        onBack={() => {
          setStage("relationship");
        }}
      />
    );
  }
}
