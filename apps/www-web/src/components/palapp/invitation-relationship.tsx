"use client";

import React, { useState } from "react";

import { ArrowLeftIcon } from "@heroicons/react/20/solid";
import Image from "next/image";

import { RelationshipSelect } from "src/components/palapp/relationship-select";
import type {
  AcceptInviteVdFamilyMemberData as AcceptInviteVdFamilyMemberRequest,
  FamilyMemberRelationship as PalAppFamilyMemberRelationship,
  PalAppInvitation,
} from "src/features/palapp";

interface InvitationLoginProps {
  dict: any;
  lang: string;
  invitation: PalAppInvitation;
  onAccept: (body: AcceptInviteVdFamilyMemberRequest) => Promise<boolean>;
  onBack: () => void;
}

export function InvitationRelationship({
  dict,
  invitation,
  onAccept,
  onBack,
  lang,
}: InvitationLoginProps) {
  const [relationship, setRelationship] =
    useState<PalAppFamilyMemberRelationship>();
  const { id, code, vdChildName, virtualDeviceId } = invitation;
  const handleAccept = async () => {
    await onAccept({
      path: { virtualDeviceId },
      body: {
        invitationId: id,
        code,
        relationship,
      },
    });
  };
  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        <div className="h-[44px]" onClick={onBack}>
          <ArrowLeftIcon className="w-[32px] h-[32px]" />
        </div>
        <div className="flex justify-between items-start mb-[31px] mt-[16px] px-[16px]">
          <div className="font-bold text-[28px] leading-[34px] w-[280px]">
            {lang === "en" && (
              <div>{`What is your relationship to ${vdChildName || "this child"}?`}</div>
            )}
            {lang === "zh" && (
              <div>{`你和${vdChildName || "他/她"}是什么关系？`}</div>
            )}
          </div>
          <Image
            alt="smile"
            className="ml-10"
            height={48}
            src="/assets/smile.svg"
            width={48}
          />
        </div>
        <RelationshipSelect
          dict={dict}
          onChange={(value) => {
            setRelationship(value);
          }}
          relationship={relationship}
        />
      </div>
      <div className="fixed bottom-0 left-0 w-full h-[96px] px-[24px] border-t-[1px] border-t-[#D4D4D4] flex items-center justify-center">
        <button
          className="w-full h-[64px] bg-[#94CBFF] text-white rounded-full disabled:bg-[#B8DCFF]"
          onClick={handleAccept}
        >
          {dict.complete}
        </button>
      </div>
    </div>
  );
}
