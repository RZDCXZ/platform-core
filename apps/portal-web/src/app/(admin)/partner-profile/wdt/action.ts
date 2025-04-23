"use server";

import { listReseller } from "@/features/reseller";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const listAllResellers = makeAction(
  async () => {
    const res = await listReseller({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.view],
    },
  },
);
