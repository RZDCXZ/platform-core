"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
import {
  DeviceSeriesWithResourcePolicy,
  ListDeviceSeriesWithResourcePolicyQuery,
  listDeviceSeriesWithResourcePolicy,
} from "@/features/device-series";
import { getPartner } from "@/features/partner";
import {
  createResourcePolicy,
  deleteResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllDeviceSeriesWithPolicy = makeAction(
  async (query: ListDeviceSeriesWithResourcePolicyQuery) => {
    return await listDeviceSeriesWithResourcePolicy(query);
  },
  { permission: { requiredPermissions: [permissions.dcpam.view] } },
);

export const setResourcePolicy = makeAction(
  async (
    deviceSeries: DeviceSeriesWithResourcePolicy,
    partnerId: string,
    index?: number,
  ) => {
    if (deviceSeries.resourcePolicy) {
      await deleteResourcePolicy(deviceSeries.resourcePolicy.id);
    } else {
      await createResourcePolicy({
        scopeLevel: PolicyScopeLevelEnum.PARTNER,
        resourceType: PolicyResourceTypeEnum.DEVICE_SERIES,
        scope: partnerId,
        resource: deviceSeries.id,
        displayOrder: dayjs().unix() + (index || 0),
      });
    }
    revalidatePath(routes.apps.dcpam.partner.series.view.path(partnerId));
  },
);

export const createResourcePolicyAction = makeAction(
  async (
    deviceSeries: DeviceSeriesWithResourcePolicy,
    partnerId: string,
    index?: number,
  ) => {
    await createResourcePolicy({
      scopeLevel: PolicyScopeLevelEnum.PARTNER,
      resourceType: PolicyResourceTypeEnum.DEVICE_SERIES,
      scope: partnerId,
      resource: deviceSeries.id,
      displayOrder: dayjs().unix() + (index || 0),
    });
    revalidatePath(routes.apps.dcpam.partner.series.view.path(partnerId));
  },
  { permission: { requiredPermissions: [permissions.dcpam.edit] } },
);

export const deleteResourcePolicyAction = makeAction(
  async (deviceSeries: DeviceSeriesWithResourcePolicy, partnerId: string) => {
    if (!deviceSeries.resourcePolicy) {
      throw new Error("设备系列未上架，无法下架");
    }
    await deleteResourcePolicy(deviceSeries.resourcePolicy.id);
    revalidatePath(routes.apps.dcpam.partner.series.view.path(partnerId));
  },
  { permission: { requiredPermissions: [permissions.dcpam.edit] } },
);

export const batchCreateResourcePolicyAction = makeAction(
  async (
    deviceSeriesList: DeviceSeriesWithResourcePolicy[],
    partnerId: string,
  ) => {
    const unlistedDeviceSeries = deviceSeriesList.filter(
      (deviceSeries) => !deviceSeries.resourcePolicy,
    );

    await Promise.all(
      unlistedDeviceSeries.map(async (deviceSeries, index) =>
        createResourcePolicy({
          scopeLevel: PolicyScopeLevelEnum.PARTNER,
          resourceType: PolicyResourceTypeEnum.DEVICE_SERIES,
          scope: partnerId,
          resource: deviceSeries.id,
          displayOrder: dayjs().unix() + index,
        }),
      ),
    );

    revalidatePath(routes.apps.dcpam.partner.series.view.path(partnerId));
  },
  { permission: { requiredPermissions: [permissions.dcpam.edit] } },
);

export const batchDeleteResourcePolicyAction = makeAction(
  async (
    deviceSeriesList: DeviceSeriesWithResourcePolicy[],
    partnerId: string,
  ) => {
    const listedDeviceSeries = deviceSeriesList.filter(
      (deviceSeries) => deviceSeries.resourcePolicy,
    );

    await Promise.all(
      listedDeviceSeries.map(
        async (deviceSeries) =>
          deviceSeries.resourcePolicy &&
          deleteResourcePolicy(deviceSeries.resourcePolicy.id),
      ),
    );

    revalidatePath(routes.apps.dcpam.partner.series.view.path(partnerId));
  },
  { permission: { requiredPermissions: [permissions.dcpam.edit] } },
);

export const getPartnerScope = makeAction(async (partnerId: string) => {
  const partner = await getPartner(partnerId);
  return partner?.loginNsKey ?? "";
});
