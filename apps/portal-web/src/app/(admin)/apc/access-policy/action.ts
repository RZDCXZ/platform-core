"use server";

import { revalidatePath } from "next/cache";

import { accessPolicyErrCodes } from "@/constants";
import type {
  CreateAccessPolicyDto,
  UpdateAccessPolicyDto,
} from "@/features/access-policy";
import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
  updateAccessPolicy,
  syncAccessPolicy,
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

export const updateAccessPolicyAction = makeAction(
  async (id: string, dto: UpdateAccessPolicyDto) => {
    // 检查是否存在相同展示顺序的 AccessPolicy
    const existingPolicies = await listAccessPolicies({
      resourceType: dto.resourceType,
      scopes: [`${dto.scopeLevel}:${dto.scope}`],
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

    // 检查是否存在相同的范围+资源组合
    const duplicatePolicies = await listAccessPolicies({
      resourceType: dto.resourceType,
      scopes: [`${dto.scopeLevel}:${dto.scope}`],
      resource: dto.resource,
      limit: 1,
    });
    const duplicateScopeResource = duplicatePolicies.result.find(
      (policy) => policy.id !== id,
    );
    if (duplicateScopeResource) {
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

    const updated = await updateAccessPolicy(id, dto);
    revalidatePath(routes.apps.apc.accessPolicy.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.apc.accessPolicy.edit],
    },
    customErrorCodes: accessPolicyErrCodes,
  },
);

export const deleteAccessPolicyAction = makeAction(
  async (id: string) => {
    await deleteAccessPolicy(id);
    revalidatePath(routes.apps.apc.accessPolicy.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.apc.accessPolicy.delete],
    },
  },
);

export const syncAccessPolicyAction = makeAction(
  async (id: string) => {
    await syncAccessPolicy(id);
    revalidatePath(routes.apps.apc.accessPolicy.index.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.apc.accessPolicy.sync],
    },
  },
);
