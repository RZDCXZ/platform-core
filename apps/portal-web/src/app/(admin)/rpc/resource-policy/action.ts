"use server";

import { revalidatePath } from "next/cache";

import { resourcePolicyErrCodes } from "@/constants";
import type {
  CreateResourcePolicyDto,
  ListResourcePolicyQuery,
} from "@/features/resource-policy";
import {
  createResourcePolicy,
  listResourcePolicy as listResourcePolicyService,
  syncResourcePolicy as syncResourcePolicyService,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { routes } from "@/lib/route";

export const listResourcePolicyAction = makeAction(
  async (query: ListResourcePolicyQuery = {}) => {
    const res = await listResourcePolicyService(query);
    return res;
  },
);

export const createResourcePolicyAction = makeAction(
  async (dto: CreateResourcePolicyDto) => {
    // 检查是否存在相同展示顺序的 ResourcePolicy
    const existingPolicies = await listResourcePolicyService({
      resourceType: dto.resourceType,
      scopes: [`PARTNER:${dto.scope}`],
      displayOrder_gte: dto.displayOrder,
      displayOrder_lte: dto.displayOrder,
      limit: 1,
    });
    if (existingPolicies.result.length > 0) {
      const error = {
        code: "DUPLICATE_DISPLAY_ORDER",
        details: [
          {
            message: "重复的展示顺序",
            field: "displayOrder",
          },
        ],
      };
      throw error;
    }
    const created = await createResourcePolicy(dto);
    revalidatePath(routes.apps.rpc.resourcePolicy.index.path, "layout");
    return created;
  },
  { customErrorCodes: resourcePolicyErrCodes },
);

export const deleteResourcePolicy = makeAction(async () => {
  return [];
});

export const syncResourcePolicyAction = makeAction(async (id: string) => {
  await syncResourcePolicyService(id);
  return { success: true };
});
