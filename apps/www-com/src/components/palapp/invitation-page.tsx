"use client";

import React, { useState } from "react";

import Image from "next/image";

import type { LoginData } from "src/app/[lang]/(palapp)/actions";
import { InvitationRelationship } from "src/components/palapp/invitation-relationship";
import { PalappLogin } from "src/components/palapp/login";
import type { Region } from "src/features/auth";
import type {
  AcceptInviteVdFamilyMemberData as AcceptInviteVdFamilyMemberRequest,
  PalAppInvitation,
} from "src/features/palapp";

import { InvitationComplete } from "./invitation-complete";

interface InvitationProps {
  dict: any;
  invitation: PalAppInvitation;
  lang: string;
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
  lang,
  regions,
}: InvitationProps) {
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
          className="mt-[78px] mx-auto"
          height={24}
          src="/assets/logo.svg"
          width={110}
        />
        <Image
          alt={`${vdChildName}${dict["'s"]} BubblePal`}
          className="mt-[64px] mx-auto rounded-lg"
          height={96}
          src={vdAvatar}
          width={96}
        />
        <div className="mt-[24px] mx-auto text-center w-[320px] text-[22px] leading-[28px]">
          <div>{`${creatorName}${dict["invites you to share"]}`}</div>
          <div>
            {vdChildName ? (
              <span className="text-[#94CBFF]">{vdChildName}</span>
            ) : null}
            {vdChildName ? (
              <span className={lang === "en" ? "text-[#94CBFF]" : ""}>
                {dict["'s"]}
              </span>
            ) : null}
            <span>{vdName || "BubblePal"}</span>
          </div>
        </div>
        <PalappLogin
          dict={dict}
          lang={lang}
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
        lang={lang}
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
