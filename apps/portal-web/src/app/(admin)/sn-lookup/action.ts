"use server";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PAGE_SIZE } from "@/app/(admin)/sn-lookup/constants";
import { convertToLocalDateTime } from "@/app/(admin)/sn-lookup/helper";
import { listDeviceSeriesByPolicy } from "@/app/(admin)/stock/action";
import { settings } from "@/config/settings";
import { listAchievementProgress } from "@/features/achievement-progress";
import {
  countProjectGears,
  getGearState,
  getProjectGear,
  listProjectGears,
} from "@/features/aiot/gear";
import type { Gear } from "@/features/aiot/gear";
import { getCharacter } from "@/features/character/service";
import { type Device, getDeviceBySn } from "@/features/device";
import {
  getDeviceGiftCard,
  listDeviceGiftCards,
} from "@/features/device-gift-card/service";
import type { DeviceGiftCard } from "@/features/device-gift-card/type";
import type {
  DeviceLog,
  DeviceLogType,
  ListDeviceLogsByTimelineQuery,
} from "@/features/device-logs";
import { listDeviceLogsByTimeline } from "@/features/device-logs";
import {
  FigurineCard,
  getFigurineCard,
  listFigurinesCard,
} from "@/features/figurine-card";
import { listGearCheckInRecords } from "@/features/gear-checkin";
import { getMembershipByUser, type Membership } from "@/features/memberships";
import { listPayments, type Payment } from "@/features/payments";
import { getPlan } from "@/features/plan";
import { Plan } from "@/features/plan/type";
import { listProducts, type Product } from "@/features/product";
import type { SnInfo } from "@/features/sn";
import { SerialNumber } from "@/features/sn";
import { getUser, type User } from "@/features/user";
import { listUserCheckInRecords } from "@/features/user-checkin";
import {
  countVirtualDevices,
  getVirtualDeviceBySn,
  listVirtualDevices,
  type VirtualDeviceWithChar,
} from "@/features/virtual-devices";
import { makeAction } from "@/lib/action";
import {
  getIpLocation,
  getIpCityString,
  type IpLocationInfo,
} from "@/lib/geoip";
import { permissions } from "@/lib/route";
import type { IResponsePaginated } from "@/types/actions";

export type DeviceGiftCardExtra = DeviceGiftCard & {
  plan: Plan;
  phone?: { dialingPrefix?: string; phoneNo?: string };
};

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
  virtualDevice: VirtualDeviceWithChar | undefined;
  deviceGiftCardInfo: DeviceGiftCardExtra[] | undefined;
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
        virtualDevice: undefined,
      };
    }

    // 获取AIoT信息
    const gear = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `sn:${sn}`,
      },
    }).catch(() => ({}) as Gear);

    const lastSeenIpCity = gear?.lastSeenIp
      ? await getIpCityString(gear.lastSeenIp)
      : undefined;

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

    const enrichedGear: Gear = {
      ...gear,
      chatMilliSec: virtualDevice?.chatMilliSec,
      lastSeenIpCity,
    };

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
    const deviceGiftCard = (
      await listDeviceGiftCards({
        sn,
        limit: 1000,
      }).catch(() => ({}) as IResponsePaginated<DeviceGiftCard>)
    ).result;

    const deviceGiftCardInfo: DeviceGiftCardExtra[] = await Promise.all(
      deviceGiftCard.map(async (card) => {
        const { id } = card.campaign.freePlan;
        const plan = await getPlan(id);
        return {
          ...card,
          plan,
          phone: { dialingPrefix: user?.dialingPrefix, phoneNo: user?.phone },
        };
      }),
    );

    return {
      deviceInfo: device,
      gearInfo: enrichedGear,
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
      virtualDevice: virtualDevice,
      deviceGiftCardInfo: deviceGiftCardInfo,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export const getIpLocationAction = makeAction(
  async (ip: string): Promise<IpLocationInfo> => {
    return await getIpLocation(ip);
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
    deviceLogs: DeviceLog[];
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
          deviceLogs: [],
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
      withTranslation: true,
    });
    const localDateTime = deviceLogs[0]?.createAt
      ? convertToLocalDateTime(deviceLogs[0].createAt)
      : undefined;
    return {
      deviceLogs,
      localDateTime,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export const listAccountLogsAction = makeAction(
  async ({
    userIds,
    sort = "-createAt",
    type,
    datetime,
    limit = PAGE_SIZE,
  }: {
    userIds?: string[];
    sort?: ListDeviceLogsByTimelineQuery["sort"];
    type?: DeviceLogType[];
    datetime?: Date;
    limit?: number;
  }): Promise<{
    deviceLogs: DeviceLog[];
    localDateTime?: string;
  }> => {
    let timeQuery = {};
    if (datetime) {
      const isDesc = sort !== "createAt";
      timeQuery = isDesc
        ? { createAt_lt: datetime }
        : { createAt_gt: datetime };
    }
    const deviceLogs = await listDeviceLogsByTimeline({
      userIds,
      sort,
      type,
      limit: limit + 1,
      ...timeQuery,
      withTranslation: true,
      withUserInfo: true,
    });
    const localDateTime = deviceLogs[0]?.createAt
      ? convertToLocalDateTime(deviceLogs[0].createAt)
      : undefined;
    return {
      deviceLogs,
      localDateTime,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export const getDeviceGiftCardByCode = makeAction(
  async (code: string) => {
    const deviceGiftCard = await getDeviceGiftCard({
      path: {
        searchCriteria: `code:${code}`,
      },
    }).catch(() => undefined);

    // 获取用户信息
    const user = deviceGiftCard?.uid
      ? await getUser(deviceGiftCard.uid).catch(() => undefined)
      : undefined;

    // 获取plan信息
    const plan = deviceGiftCard?.campaign?.freePlan?.id
      ? await getPlan(deviceGiftCard.campaign.freePlan.id).catch(
          () => undefined,
        )
      : undefined;

    // 设备礼品卡详情数据
    const deviceGiftCardInfo = deviceGiftCard
      ? [
          {
            campaignName: plan?.name,
            expireAt: deviceGiftCard.campaign.expireAt,
            useAt: deviceGiftCard.useAt,
            phone: user?.phone,
          },
        ]
      : [];

    return {
      deviceGiftCardInfo,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);

export type AccountSearchUserInfoType = {
  user: User | undefined;
  membership: Membership | null;
  gears: Gear[];
  virtualDeviceCount: number;
};

export interface AccountCardsInfo {
  paymentsInfo: Payment[] | undefined;
  userInfo: AccountSearchUserInfoType;
  deviceGiftCardInfo: DeviceGiftCardExtra[] | undefined;
  figurineCardsInfo: FigurineCard[] | undefined;
  virtualDevicesInfo: VirtualDeviceWithChar[] | undefined;
}

export const getAccountCardsInfo = makeAction(
  async (account: string): Promise<AccountCardsInfo> => {
    // 获取当前用户信息
    const user = (await getUser(account)) as User;

    const { gears } = await listProjectGears(
      `key:${settings.aiot.project.key}`,
      {
        bindTo: user.id,
        limit: 1000,
        count: false,
      },
    );
    const virtualDeviceCount = await countVirtualDevices({
      query: { uid: user.id },
    });

    // 获取会员信息
    const paymentsInfo = (
      await listPayments({
        uid: user.id,
        _limit: 1000,
      }).catch(() => ({}) as IResponsePaginated<Payment>)
    ).result;

    // 获取用户的会员信息
    const membership = await getMembershipByUser(user.id).catch(
      () => ({}) as Membership,
    );

    // 获取设备礼品卡信息
    const deviceGiftCard = (
      await listDeviceGiftCards({
        uid: user.id,
        limit: 1000,
      }).catch(() => ({}) as IResponsePaginated<DeviceGiftCard>)
    ).result;

    const deviceGiftCardInfo: DeviceGiftCardExtra[] = await Promise.all(
      deviceGiftCard.map(async (card) => {
        const { id } = card.campaign.freePlan;
        const plan = await getPlan(id);
        return { ...card, plan };
      }),
    );
    // 获取小塑像
    const figurineCardsInfo = (
      await listFigurinesCard({ useBy: user.id, limit: 1000 }).catch(
        () => ({}) as IResponsePaginated<FigurineCard>,
      )
    ).result;

    // 获取虚拟设备信息
    const virtualDevicesInfo = await listVirtualDevices({
      uid: user.id,
      limit: 1000,
      sort: "-createAt",
    }).catch(() => [] as VirtualDeviceWithChar[]);

    // 为每个虚拟设备获取角色详情
    const virtualDevicesWithCharacters = await Promise.all(
      virtualDevicesInfo.map(async (device) => {
        if (device.characterId) {
          try {
            const character = await getCharacter(device.characterId);
            return {
              ...device,
              character,
            };
          } catch {
            return device;
          }
        }
        return device;
      }),
    );

    return {
      userInfo: {
        user,
        membership,
        gears,
        virtualDeviceCount,
      },
      deviceGiftCardInfo,
      paymentsInfo,
      figurineCardsInfo,
      virtualDevicesInfo: virtualDevicesWithCharacters,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.viewAccount],
    },
  },
);
export const getFigurineCardByCode = makeAction(
  async (code: string) => {
    const figurineCard = await getFigurineCard({
      path: {
        searchCriteria: `code:${code}`,
      },
    }).catch(() => {
      throw new Error("未找到该小塑像兑换卡");
    });
    // 获取用户信息
    const user = figurineCard.useBy
      ? await getUser(figurineCard.useBy).catch(() => undefined)
      : undefined;
    // 小塑像兑换卡详情
    const figurineCardInfo = figurineCard
      ? [
          {
            name: figurineCard?.figurine.character.name,
            uftId: figurineCard.uftId,
            useAt: figurineCard.useAt,
            phone: user?.phone,
          },
        ]
      : [];
    return {
      figurineCardInfo,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);
export const listUserCheckInRecordsAction = makeAction(
  async (userId: string, options?: { limit?: number; offset?: number }) => {
    const { limit = 20, offset = 0 } = options || {};
    return await listUserCheckInRecords({
      userId,
      limit,
      offset,
      sort: "-checkInAt",
    });
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.viewAccount],
    },
  },
);

export const listAchievementProgressesAction = makeAction(
  async (userId: string, options?: { limit?: number; offset?: number }) => {
    const { limit = 20, offset = 0 } = options || {};
    return await listAchievementProgress({
      uid: userId,
      limit,
      offset,
      sort: "-updateAt",
    });
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.viewAccount],
    },
  },
);

export const listGearCheckInRecordsAction = makeAction(
  async (gearId: string, options?: { limit?: number; offset?: number }) => {
    const { limit = 20, offset = 0 } = options || {};
    const result = await listGearCheckInRecords({
      gearId,
      limit,
      offset,
      sort: "-checkInAt",
    });

    // 批量获取用户信息
    const userIds = Array.from(
      new Set(result.result.map((record) => record.userId)),
    );
    const users = await Promise.all(
      userIds.map((userId) => getUser(userId).catch(() => undefined)),
    );
    const userMap = new Map<string, User>();
    for (const user of users) {
      if (user?.id) {
        userMap.set(user.id, user);
      }
    }

    // 合并用户信息到打卡记录
    const recordsWithUser = result.result.map((record) => ({
      ...record,
      user: userMap.get(record.userId),
    }));

    return {
      result: recordsWithUser,
      total: result.total,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.sn.view],
    },
  },
);
