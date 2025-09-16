"use client";

import { ArrowLeftIcon } from "@heroicons/react/20/solid";
import Image from "next/image";
import React, { useState } from "react";
import { RelationshipSelect } from "src/components/palapp/relationship-select";

import { LANGUAGES, useLang } from "src/lib/i18n";
import type {
  AcceptInviteVdFamilyMemberData as AcceptInviteVdFamilyMemberRequest,
  FamilyMemberRelationship as PalAppFamilyMemberRelationship,
  PalAppInvitation,
} from "src/features/palapp";

interface InvitationLoginProps {
  dict: any;
  invitation: PalAppInvitation;
  onAccept: (body: AcceptInviteVdFamilyMemberRequest) => Promise<boolean>;
  onBack: () => void;
}

export function InvitationRelationship({
  dict,
  invitation,
  onAccept,
  onBack,
}: InvitationLoginProps) {
  const lang = useLang();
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
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="h-[44px]" onClick={onBack}>
          <ArrowLeftIcon className="size-[32px]" />
        </div>
        <div className="mb-[31px] mt-[16px] flex items-start justify-between px-[16px]">
          <div className="w-[280px] text-[28px] font-bold leading-[34px]">
            {lang === LANGUAGES.EN && (
              <div>{`What is your relationship to ${vdChildName || "this child"}?`}</div>
            )}
            {lang === LANGUAGES.ZH && (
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
      <div className="fixed bottom-0 left-0 flex h-[96px] w-full items-center justify-center border-t border-t-[#D4D4D4] px-[24px]">
        <button
          className="h-[64px] w-full rounded-full bg-[#94CBFF] text-white disabled:bg-[#B8DCFF]"
          onClick={handleAccept}
        >
          {dict.complete}
        </button>
      </div>
    </div>
  );
}
