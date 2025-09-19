"use server";

import { revalidatePath } from "next/cache";

import { getPartner, updatePartner } from "@/features/partner";
import { listReseller, ListResellerQuery } from "@/features/reseller";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const getwdt = makeAction(
  async (scope: string) => getPartner(`loginNsKey:${scope}`),
  {
    permission: {
      requiredPermissions: [permissions.wdt.view],
    },
  },
);

export const updateWarehouseById = makeAction(
  async (id: string, data) => {
    const res = await updatePartner(id, data);
    revalidatePath(routes.apps.stock.wdt.warehouse.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.wdt.edit],
    },
  },
);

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
      requiredPermissions: [permissions.wdt.view],
    },
  },
);
