"use server";

import { revalidatePath } from "next/cache";

import { resourceErrCodes } from "@/constants";
import type {
  CreateResourceDto,
  ListResourceQuery,
  UpdateResourceDto,
} from "@/features/resource";
import {
  listResource,
  createResource,
  updateResource,
  getResource,
  deleteResource,
} from "@/features/resource";
import type { ListResourceLabelQuery } from "@/features/resource-label";
import { listResourceLabel } from "@/features/resource-label";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllResource = makeAction(
  async (query: ListResourceQuery) => {
    const res = await listResource(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.resource.view],
    },
  },
);

export const createResourceWithBaseInfo = makeAction(
  async (
    dto: Pick<
      CreateResourceDto,
      "key" | "name" | "url" | "partnerId" | "contentType" | "labelIds"
    > & { overwrite?: boolean },
  ) => {
    // 如果指定覆盖，先查找并删除已存在的同key资源
    if (dto.overwrite && dto.key) {
      const existingResources = await listResource({
        key: [dto.key],
        partnerId: dto.partnerId,
        limit: 1,
      });

      if (existingResources.result.length > 0) {
        const existingResource = existingResources.result[0];
        await deleteResource(existingResource.id);
      }
    }

    const created = await createResource(dto);
    revalidatePath(routes.apps.resource.index.path);
    return created;
  },
  {
    customErrorCodes: resourceErrCodes,
    permission: {
      requiredPermissions: [permissions.resource.create],
    },
  },
);

export const deleteResourceById = makeAction(
  async (id: string) => {
    await deleteResource(id);
    revalidatePath(routes.apps.resource.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.resource.delete],
    },
  },
);

export const updqateResourceById = makeAction(
  async (
    id: string,
    dto: Pick<
      UpdateResourceDto,
      "key" | "name" | "url" | "partnerId" | "contentType" | "labelIds"
    > & { overwrite?: boolean },
  ) => {
    // 如果指定覆盖，先查找并删除已存在的同key资源（排除当前编辑的资源）
    if (dto.overwrite && dto.key && dto.partnerId) {
      const existingResources = await listResource({
        key: [dto.key],
        partnerId: dto.partnerId,
        limit: 1,
      });

      // 如果找到的资源不是当前正在编辑的资源，则删除它
      if (existingResources.result.length > 0) {
        const existingResource = existingResources.result[0];
        if (existingResource.id !== id) {
          await deleteResource(existingResource.id);
        }
      }
    }

    const updated = await updateResource(id, dto);
    revalidatePath(routes.apps.resource.index.path);
    return updated;
  },
  {
    customErrorCodes: resourceErrCodes,
    permission: {
      requiredPermissions: [permissions.resource.edit],
    },
  },
);

export const getResourceById = makeAction(
  async (id: string) => getResource(id),
  {
    permission: {
      requiredPermissions: [permissions.resource.view],
    },
  },
);

export const listAllResourceLabel = makeAction(
  async (query: ListResourceLabelQuery) => {
    const res = await listResourceLabel({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [
        permissions.resource.view,
        permissions.resourceLabels.view,
      ],
    },
  },
);
