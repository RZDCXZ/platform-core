"use server";

import { revalidatePath } from "next/cache";

import { accessPolicyErrCodes } from "@/constants";
import type {
  CreateAccessPolicyDto,
} from "@/features/access-policy";
import {
  createAccessPolicy,
  listAccessPolicies,
} from "@/features/access-policy/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createAccessPolicyAction = makeAction(
  async (dto: CreateAccessPolicyDto) => {
    // 检查是否存在相同展示顺序的 AccessPolicy
    const existingPolicies = await listAccessPolicies({
      resourceType: dto.resourceType,
      scopes: [`${dto.scopeLevel}:${dto.scope}`],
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

    // 检查是否存在相同的范围+资源组合
    const duplicatePolicies = await listAccessPolicies({
      resourceType: dto.resourceType,
      scopes: [`${dto.scopeLevel}:${dto.scope}`],
      resource: dto.resource,
      limit: 1,
    });
    if (duplicatePolicies.result.length > 0) {
      const error = {
        code: "DUPLICATE_SCOPE_RESOURCE",
        details: [
          {
            message: "该访问策略已存在",
            field: "resource",
          },
        ],
      };
      throw error;
    }

    const created = await createAccessPolicy(dto);
    revalidatePath(routes.apps.apc.accessPolicy.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.apc.accessPolicy.create],
    },
    customErrorCodes: accessPolicyErrCodes,
  },
);
