"use server";

import { listReseller, type ListResellerQuery } from "@/features/reseller";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const listResellerByPartner = makeAction(
  async (query: ListResellerQuery) => {
    const res = await listReseller({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.view],
    },
  },
);
