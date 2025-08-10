"use server";

import { revalidatePath } from "next/cache";

import { resourceErrCodes } from "@/constants";
import type {
  CreateResourceDto,
  ListResourceQuery,
  Resource,
  UpdateResourceDto,
} from "@/features/resource";
import {
  listResource,
  createResource,
  updateResource,
  getResource,
  deleteResource,
  findResourceByPartnerAndKey,
  mergeLabelsToResource,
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

export const createResourceWithLabelMerge = makeAction(
  async (
    dto: Pick<
      CreateResourceDto,
      "key" | "name" | "url" | "partnerId" | "contentType" | "labelIds"
    >,
  ) => {
    let result: Resource | undefined;
    // 如果有key，先检查资源是否存在
    if (dto.key) {
      const existingResource = await findResourceByPartnerAndKey(
        dto.partnerId,
        dto.key,
      );

      if (existingResource) {
        // 资源已存在，合并标签
        result = await mergeLabelsToResource(
          existingResource.id,
          dto.labelIds || [],
          dto.partnerId,
        );
      }
    }

    if (!result) {
      // 资源不存在，正常创建
      result = await createResource(dto);
    }
    revalidatePath(routes.apps.resource.index.path);
    return result;
  },
  {
    customErrorCodes: resourceErrCodes,
    permission: {
      requiredPermissions: [permissions.resource.create],
    },
  },
);
