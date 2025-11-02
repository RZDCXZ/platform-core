"use server";

import { ListLeadsQuery } from "@/features/website-content";
import { listLeads } from "@/features/website-content/service";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const listLeadsAction = makeAction(
  async (query: ListLeadsQuery) => {
    const res = await listLeads(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.owc.leads.view] } },
);
