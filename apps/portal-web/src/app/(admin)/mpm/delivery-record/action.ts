"use server";

import { getPortalPushConfig } from "@/features/portal-website-config";
import type { ListDeliveryRecordQuery } from "@/features/push/delivery-record";
import {
  getDeliveryRecord,
  listDeliveryRecord,
} from "@/features/push/delivery-record";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

// 获取投递记录列表
export const listDeliveryRecordAction = makeAction(
  async (query: ListDeliveryRecordQuery) => {
    const pushConfig = await getPortalPushConfig();
    if (!pushConfig) {
      return { result: [], total: 0 };
    }
    return await listDeliveryRecord({
      ...query,
      projectId: pushConfig.projectId,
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
