"use server";

import type { ListPartnerQuery } from "@/features/partner";
import { listPartners } from "@/features/partner";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/routes";

export const listAllPartners = makeAction(
  async (query: ListPartnerQuery) => {
    const res = await listPartners(query);
    return res;
  },
  {
    permission: {
      requiredRoles: permissions.dcpam.view,
    },
  },
);
