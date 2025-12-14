"use server";

import { revalidatePath } from "next/cache";

import { deviceGenRecordErrCodes } from "@/constants";
import dayjs from "@/dayjs-config";
import { getMyInfo } from "@/features/auth";
import { createDeviceGenRecord } from "@/features/device-gen-record";
import type { CreateDeviceGenRecordData } from "@/features/device-gen-record";
import { getPartner } from "@/features/partner";
import { createResourcePolicy } from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { routes } from "@/lib/route";

export const createProductionPlan = makeAction(
  async (data: CreateDeviceGenRecordData) => {
    // 创建生产记录
    const created = await createDeviceGenRecord(data);

    // 获取当前用户的partner信息
    const currentUser = await getMyInfo();
    const partner = await getPartner(`loginNsKey:${currentUser.scope}`);

    // 为当前合作伙伴创建访问策略
    if (partner?.id && created.id) {
      await createResourcePolicy({
        scopeLevel: "PARTNER",
        resourceType: "DEVICE_GEN_RECORD",
        scope: partner.id,
        resource: created.id,
        displayOrder: dayjs().unix(),
      });
    }

    revalidatePath(routes.apps.dlm.production.index.path);
    return created;
  },
  {
    customErrorCodes: deviceGenRecordErrCodes,
  },
);
