"use server";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PAGE_SIZE } from "@/app/(admin)/sn-lookup/constants";
import { convertToLocalDateTime } from "@/app/(admin)/sn-lookup/helper";
import type { DeviceLogWithContent } from "@/app/(admin)/sn-lookup/use-log";
import { listDeviceSeriesByPolicy } from "@/app/(admin)/stock/action";
import { settings } from "@/config/settings";
import { getGearState } from "@/features/aiot";
import { type Device, getDeviceBySn } from "@/features/device";
import { listDeviceGiftCards } from "@/features/device-gift-card/service";
import type { DeviceGiftCard } from "@/features/device-gift-card/type";
import type {
  DeviceLog,
  DeviceLogPayload,
  DeviceLogType,
  ListDeviceLogsByTimelineQuery,
} from "@/features/device-logs";
import { listDeviceLogsByTimeline } from "@/features/device-logs";
import type { Gear } from "@/features/gear";
import { countProjectGears, getProjectGear } from "@/features/gear/service";
import { getMembershipByUser, type Membership } from "@/features/memberships";
import { listPayments, type Payment } from "@/features/payments";
import { listProducts, type Product } from "@/features/product";
import type { SnInfo } from "@/features/sn";
import { SerialNumber } from "@/features/sn";
import { getUser, type User } from "@/features/user";
import {
  countVirtualDevices,
  getVirtualDeviceBySn,
  type VirtualDeviceWithChar,
} from "@/features/virtual-devices";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";
import type { IResponsePaginated } from "@/types/actions";

export interface CardsInfo {
  deviceInfo: Device | undefined;
  gearInfo: Gear | undefined;
  productInfo:
    | {
        product: Product;
        device: Device;
      }
    | undefined;
  gearStateResult: unknown;
  charactorInfo: VirtualDeviceWithChar | undefined;
  paymentsInfo: Payment[] | undefined;
  userInfo:
    | {
        user: User | undefined;
        membership: Membership | null;
        gearCount: number;
        virtualDeviceCount: number;
      }
    | undefined;
  snInfo: SnInfo | undefined;
  deviceGiftCardInfo: DeviceGiftCard[] | undefined;
}

export const getAllCardInfo = makeAction(
  async (sn: string): Promise<CardsInfo> => {
    // 获取当前用户信息
    const { data: partner } = await getPartnerByCurrentUser();

    // 获取 sn 信息
    let serialNumber = null;
    try {
      serialNumber = SerialNumber.decodeSn(sn);
    } catch {
      serialNumber = null;
    }

    // 获取设备信息
    const device = await getDeviceBySn(sn).catch(() => ({}) as Device);

    // 获取有效的设备系列
    const policy = await listDeviceSeriesByPolicy(
      [partner?.id || ""],
      device.series?.id,
    );

    if (!device.id || policy.data?.length === 0) {
      return {
        deviceInfo: undefined,
        gearInfo: undefined,
        productInfo: undefined,
        gearStateResult: undefined,
        charactorInfo: undefined,
        paymentsInfo: undefined,
        userInfo: undefined,
        snInfo: serialNumber
          ? {
              sn,
              seriesNo: serialNumber.model,
              mfrNo: serialNumber.manufacturer,
              sellerNo: serialNumber.salesChannel,
              year: serialNumber.year,
              week: serialNumber.week,
            }
          : undefined,
        deviceGiftCardInfo: undefined,
      };
    }

    // 获取AIoT信息
    const gear = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `sn:${sn}`,
      },
    }).catch(() => ({}) as Gear);
    // 获取AIoT实时状态
    const gearStateResult = await getGearState(gear.id).catch(() => ({}));

    // 获取商品信息
    const products = device.sku
      ? await listProducts({ sku: [device.sku] }).catch(() => ({
          result: [],
        }))
      : { result: [] };

    // 获取角色信息
    const virtualDevice = await getVirtualDeviceBySn(sn).catch(
      () => ({}) as VirtualDeviceWithChar,
    );

    // 获取会员信息
    const payments = virtualDevice.uid
      ? await listPayments({
          uid: virtualDevice.uid,
          _limit: 1000,
        }).catch(() => ({}) as IResponsePaginated<Payment>)
      : ({} as IResponsePaginated<Payment>);

    // 获取用户信息
    const user = virtualDevice.uid
      ? await getUser(virtualDevice.uid).catch(() => ({}) as User)
      : ({} as User);

    // 获取用户的会员信息
    const membership = virtualDevice.uid
      ? await getMembershipByUser(virtualDevice.uid).catch(
          () => ({}) as Membership,
        )
      : ({} as Membership);

    // 获取用户的设备数量
    const gearCount = virtualDevice.uid
      ? await countProjectGears({
          path: { projectSearchCriteria: `key:${settings.aiot.project.key}` },
          query: { bindTo: virtualDevice.uid },
        }).catch(() => 0)
      : 0;

    // 获取用户拥有的虚拟设备(玩具)数量
    const virtualDeviceCount = virtualDevice.uid
      ? await countVirtualDevices({
          query: { uid: virtualDevice.uid },
        }).catch(() => 0)
      : 0;

    // 获取设备礼品卡信息
    const deviceGiftCardInfo = await listDeviceGiftCards({
      sn,
      _limit: 1000,
    }).catch(() => ({}) as IResponsePaginated<DeviceGiftCard>);

    return {
      deviceInfo: device,
      gearInfo: gear,
      productInfo: {
        product: products.result[0],
        device,
      },
      gearStateResult,
      charactorInfo: virtualDevice,
      paymentsInfo: payments.result,
      userInfo: {
        user,
        membership,
        gearCount,
        virtualDeviceCount,
      },
      snInfo: serialNumber
        ? {
            sn,
            seriesNo: serialNumber.model,
            mfrNo: serialNumber.manufacturer,
            sellerNo: serialNumber.salesChannel,
            year: serialNumber.year,
            week: serialNumber.week,
          }
        : undefined,
      deviceGiftCardInfo: deviceGiftCardInfo.result,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export const getGearIdBySn = makeAction(
  async (sn: string) => {
    const gear = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `sn:${sn}`,
      },
    }).catch(() => undefined);
    return gear?.id;
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export const getSnByGearId = makeAction(
  async (gearId: string) => {
    const gear = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: gearId,
      },
    }).catch(() => undefined);
    return gear?.sn;
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export const getUserInfo = makeAction(
  async (userId: string) => {
    const user = await getUser(userId);
    const membership = await getMembershipByUser(userId);
    const gearCount = await countProjectGears({
      path: { projectSearchCriteria: `key:${settings.aiot.project.key}` },
      query: { bindTo: userId },
    });
    const virtualDeviceCount = await countVirtualDevices({
      query: { uid: userId },
    });
    return {
      user,
      membership,
      gearCount,
      virtualDeviceCount,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export const listDeviceLogsByTimelineAction = makeAction(
  async (query: ListDeviceLogsByTimelineQuery) => {
    const deviceLogs = await listDeviceLogsByTimeline(query);
    return deviceLogs;
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export const listLogsAction = makeAction(
  async ({
    gearIds,
    sn,
    sort = "-createAt",
    type,
    datetime,
    limit = PAGE_SIZE,
  }: {
    gearIds?: string[];
    sn: string;
    sort?: ListDeviceLogsByTimelineQuery["sort"];
    type?: DeviceLogType[];
    datetime?: Date;
    limit?: number;
  }): Promise<{
    logsWithContent: DeviceLogWithContent[];
    localDateTime?: string;
  }> => {
    // 获取当前用户信息
    const { data: partner } = await getPartnerByCurrentUser();

    // 通过 sn 检查权限
    const device = await getDeviceBySn(sn).catch(() => undefined);
    if (device?.series?.id) {
      const policy = await listDeviceSeriesByPolicy(
        [partner?.id || ""],
        device.series.id,
      );

      // 如果没有权限，返回空数据
      if (policy.data?.length === 0) {
        return {
          logsWithContent: [],
          localDateTime: undefined,
        };
      }
    }

    let timeQuery = {};
    if (datetime) {
      const isDesc = sort !== "createAt";
      timeQuery = isDesc
        ? { createAt_lt: datetime }
        : { createAt_gt: datetime };
    }
    const deviceLogs = await listDeviceLogsByTimeline({
      gearIds,
      sort,
      type,
      limit: limit + 1,
      ...timeQuery,
    });
    const logsWithContent = await Promise.all(
      deviceLogs.map(async (log) => {
        const content = await toHumanReadableLog(log);
        return {
          ...log,
          content,
        };
      }),
    );
    const localDateTime = deviceLogs[0]?.createAt
      ? convertToLocalDateTime(deviceLogs[0].createAt)
      : undefined;
    return {
      logsWithContent,
      localDateTime,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

/**
 * 转换日志为可读文本
 */
export const toHumanReadableLog = async (log: DeviceLog) => {
  const results: string[] = [];
  let data: DeviceLogPayload = {};

  try {
    if (log.payload) {
      data = JSON.parse(log.payload) as DeviceLogPayload;
    }
  } catch {
    // ignore
  }

  const logType = log.type as string;

  if (logType === "VD_UPDATED" && data.updateReq) {
    const { updateReq } = data;

    // 1. 切换角色
    if (
      "characterId" in updateReq &&
      (updateReq.characterId === null ||
        typeof updateReq.characterId === "string")
    ) {
      if (updateReq.characterId) {
        results.push(`切换角色至 ${updateReq.characterId}`);
      } else {
        results.push("切换为默认角色");
      }
    }

    // 2. 设置儿童信息
    if (
      "child" in updateReq &&
      (updateReq.child === null || typeof updateReq.child === "string")
    ) {
      if (updateReq.child) {
        results.push("设置使用者信息");
      } else {
        results.push("清除使用者信息");
      }
    }

    // 3. 设置预设提示词
    if (
      "presetPrompts" in updateReq &&
      (updateReq.presetPrompts === null ||
        Array.isArray(updateReq.presetPrompts))
    ) {
      if (updateReq.presetPrompts && updateReq.presetPrompts.length > 0) {
        results.push("设置预设提示词");
      } else {
        results.push("清除预设提示词");
      }
    }

    // 4. 切换声音
    if (
      "voiceId" in updateReq &&
      (updateReq.voiceId === null || typeof updateReq.voiceId === "string")
    ) {
      if (updateReq.voiceId) {
        results.push(`设置自定义声音为 ${updateReq.voiceId}`);
      } else {
        results.push("清除自定义声音");
      }
    }

    // 5. 设置提示词
    if (
      "prompt" in updateReq &&
      (updateReq.prompt === null || typeof updateReq.prompt === "string")
    ) {
      if (updateReq.prompt) {
        results.push("设置提示词");
      } else {
        results.push("清除提示词");
      }
    }

    // 6. 设置头像
    if (
      "avatar" in updateReq &&
      (updateReq.avatar === null || typeof updateReq.avatar === "string")
    ) {
      if (updateReq.avatar) {
        results.push("设置头像");
      } else {
        results.push("清除头像");
      }
    }

    // 7. 设置智能体名字
    if (
      "name" in updateReq &&
      (updateReq.name === null || typeof updateReq.name === "string")
    ) {
      if (updateReq.name) {
        results.push(`设置智能体名字为 ${updateReq.name}`);
      } else {
        results.push("清除智能体名字");
      }
    }

    // 8. 设置智能体性别
    if (
      "gender" in updateReq &&
      (updateReq.gender === null || typeof updateReq.gender === "string")
    ) {
      if (updateReq.gender) {
        results.push(`设置智能体性别为 ${updateReq.gender}`);
      } else {
        results.push("清除智能体性别");
      }
    }
  } else if (logType === "VD_BINDING_CHANGED" && "afterGearId" in data) {
    if (data.afterGearId) {
      // 9. 绑定设备
      const { data: sn } = await getSnByGearId(data.afterGearId);
      results.push(`绑定智能体至 ${sn}`);
    } else if (data.prevGearId) {
      // 10. 解绑设备
      const { data: sn } = await getSnByGearId(data.prevGearId);
      results.push(`解绑智能体与 ${sn}`);
    }
  } else if (logType === "AIOT_INPUT_MESSAGE") {
    // 11. 用户说话
    results.push(`用户说：${data.text}`);
  } else if (
    logType === "AIOT_OUTPUT_MESSAGE" ||
    logType === "AITO_OUTPUT_MESSAGE"
  ) {
    // 12. AI 回复
    results.push(`AI 回复：${data.text}`);
  } else if (
    logType === "AIOT_OUTPUT_COMMAND" ||
    logType === "AITO_OUTPUT_COMMAND"
  ) {
    // 13. 语音指令
    results.push(`${data.text}`);
  }

  return results.join("；");
};
