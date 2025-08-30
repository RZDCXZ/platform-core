"use server";

import { revalidatePath } from "next/cache";

import { resourcePolicyErrCodes } from "@/constants";
import type {
  CreateResourcePolicyDto,
  ListResourcePolicyQuery,
  UpdateResourcePolicyDto,
} from "@/features/resource-policy";
import {
  createResourcePolicy,
  deleteResourcePolicy,
  listResourcePolicy as listResourcePolicyService,
  syncResourcePolicy as syncResourcePolicyService,
  updateResourcePolicy,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listResourcePolicyAction = makeAction(
  async (query: ListResourcePolicyQuery = {}) => {
    const res = await listResourcePolicyService(query);
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.rpc.resourcePolicy.view] },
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
  {
    permission: {
      requiredPermissions: [permissions.rpc.resourcePolicy.create],
    },
    customErrorCodes: resourcePolicyErrCodes,
  },
);

export const deleteResourcePolicyAction = makeAction(
  async (id: string) => {
    await deleteResourcePolicy(id);
    revalidatePath(routes.apps.rpc.resourcePolicy.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.rpc.resourcePolicy.delete],
    },
  },
);

export const syncResourcePolicyAction = makeAction(
  async (id: string) => {
    await syncResourcePolicyService(id);
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.rpc.resourcePolicy.sync],
    },
  },
);

export const updateResourcePolicyAction = makeAction(
  async (id: string, dto: UpdateResourcePolicyDto) => {
    // 检查是否存在相同展示顺序的 ResourcePolicy(partner+resourceType)
    const existingPolicies = await listResourcePolicyService({
      resourceType: dto.resourceType,
      scopes: [`PARTNER:${dto.scope}`],
      displayOrder_gte: dto.displayOrder,
      displayOrder_lte: dto.displayOrder,
      limit: 1,
    });
    // 排除当前正在编辑的策略
    const duplicate = existingPolicies.result.find(
      (policy) => policy.id !== id,
    );
    if (duplicate) {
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
    const updated = await updateResourcePolicy(id, dto);
    revalidatePath(routes.apps.rpc.resourcePolicy.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.rpc.resourcePolicy.edit],
    },
    customErrorCodes: resourcePolicyErrCodes,
  },
);
