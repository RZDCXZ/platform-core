"use server";

import type { ListDeliveryRecordQuery } from "@/features/push/delivery-record";
import {
  getDeliveryRecord,
  listDeliveryRecord,
} from "@/features/push/delivery-record";
import { getPushProject } from "@/features/push/project";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

// 获取投递记录列表
export const listDeliveryRecordAction = makeAction(
  async (query: ListDeliveryRecordQuery & { key?: string }) => {
    const { key, ...restQuery } = query;

    // 如果没有 key，返回空列表
    if (!key) {
      return { result: [], total: 0 };
    }

    // 通过 key 获取项目信息
    let projectId: string | undefined;
    try {
      const project = await getPushProject(`key:${key}`);
      projectId = project?.id;
    } catch {
      // 获取失败，返回空列表
      return { result: [], total: 0 };
    }

    if (!projectId) {
      return { result: [], total: 0 };
    }

    return await listDeliveryRecord({
      ...restQuery,
      projectId,
    });
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.deliveryRecord.view],
    },
  },
);

export const getDeliveryRecordAction = makeAction(
  async (id: string) => {
    return getDeliveryRecord(id);
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.deliveryRecord.view],
    },
  },
);
