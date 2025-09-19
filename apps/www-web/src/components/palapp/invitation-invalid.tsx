"use client";

import { t } from "@lingui/core/macro";
import Image from "next/image";

export function InvitationInvalid() {
  return (
    <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="flex items-end justify-center pb-[25px]">
        <Image
          alt={t`Opps! Invitation has expired!`}
          height={192}
          src="/assets/invalid.svg"
          width={177}
        />
      </div>
      <div className="text-center text-[#D0D0D1]">
        {t`Opps! Invitation has expired!`}
      </div>
    </div>
  );
}
