"use server";

import { revalidatePath } from "next/cache";

import { deviceSeriesErrCodes } from "@/constants";
import {
  createDeviceSeries,
  CreateDeviceSeriesDto,
  deleteDeviceSeries,
  updateDeviceSeries,
  UpdateDeviceSeriesDto,
} from "@/features/device-series";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

/**
 * 更新设备系列
 * @param id - ID
 * @param dto - 设备系列属性
 */
export const updateDeviceSeriesAction = makeAction(
  async (id: string, dto: UpdateDeviceSeriesDto) => {
    const updated = await updateDeviceSeries(id, dto);
    revalidatePath(routes.apps.dcpam.deviceSeries.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dcpam.deviceSeries.edit],
    },
    customErrorCodes: deviceSeriesErrCodes,
  },
);

/**
 * 创建设备系列
 * @param id - ID
 * @param dto - 设备系列属性
 */
export const createDeviceSeriesAction = makeAction(
  async (dto: CreateDeviceSeriesDto) => {
    // 创建设备系列
    const res = await createDeviceSeries(dto);
    revalidatePath(routes.apps.dcpam.deviceSeries.index.path, "layout");
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dcpam.deviceSeries.create],
    },
    customErrorCodes: deviceSeriesErrCodes,
  },
);

/**
 * 删除设备系列
 * @param id - ID
 */
export const deleteDeviceSeriesAction = makeAction(
  async (id: string) => {
    await deleteDeviceSeries(id);
    revalidatePath(routes.apps.dcpam.deviceSeries.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dcpam.deviceSeries.delete],
    },
  },
);
