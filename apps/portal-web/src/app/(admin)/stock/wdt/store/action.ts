"use server";

import { revalidatePath } from "next/cache";

import { getPartner, updatePartner } from "@/features/partner";
import { ListResellerByPolicyQuery, Reseller } from "@/features/reseller";
import {
  listResourcePolicy,
  ResourcePolicyListResult,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";
type ResourcePolicyWithReseller = ResourcePolicyListResult & {
  reseller: Reseller;
};
export const getwdt = makeAction(
  async (scope: string) => getPartner(`loginNsKey:${scope}`),
  {
    permission: {
      requiredPermissions: [permissions.wdt.view],
    },
  },
);
export const updateStoreById = makeAction(
  async (id: string, data) => {
    const res = await updatePartner(id, data);
    revalidatePath(routes.apps.stock.wdt.store.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.wdt.edit],
    },
  },
);

export const listResellersInPartners = makeAction(
  async (query: ListResellerByPolicyQuery) => {
    const { limit = 1000, scope } = query;
    const policiesRes = await listResourcePolicy({
      scopes: [`PARTNER:${scope}`],
      resourceType: "RESELLER",
      populate: true, // 获取关联的经销商详情
      limit,
    });
    const result = policiesRes.result
      .filter((policy): policy is ResourcePolicyWithReseller =>
        Boolean(policy.reseller),
      )
      .map((policy) => ({
        ...policy.reseller,
      }));
    return {
      result,
    };
  },
  { permission: { requiredPermissions: [permissions.wdt.view] } },
);
