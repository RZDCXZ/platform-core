"use server";

import { revalidatePath } from "next/cache";

import { gearErrCodes } from "@/constants";
import {
  createProjectGear,
  getProjectGear,
  listProjectGears,
  updateProjectGear,
  type ListProjectGearsQuery,
} from "@/features/aiot/gear";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

// 获取 gears 列表
export const listGearsAction = makeAction(
  async (projectId: string, query: ListProjectGearsQuery) => {
    return await listProjectGears(projectId, { ...query });
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.view],
    },
  },
);

// 创建 gear
export const createGearAction = makeAction(
  async (projectId: string, dto: { eid: string; sn: string }) => {
    const created = await createProjectGear(projectId, dto);
    revalidatePath(routes.apps.aiot.project.gears.path(projectId), "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.create],
    },
    customErrorCodes: gearErrCodes,
  },
);

// 更新 gear
export const updateGearAction = makeAction(
  async (
    projectId: string,
    gearId: string,
    data: { eid?: string; sn?: string; bindTo?: string; data?: string },
  ) => {
    const res = await updateProjectGear(projectId, gearId, data);
    revalidatePath(routes.apps.aiot.project.gears.path(projectId), "layout");
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.edit],
    },
    customErrorCodes: gearErrCodes,
  },
);

// 获取 gear 详情（用于调试信息）
export const getGearDebugInfoAction = makeAction(
  async (projectId: string, gearId: string) => {
    return await getProjectGear({
      path: {
        projectSearchCriteria: projectId,
        gearSearchCriteria: gearId,
      },
    });
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.view],
    },
  },
);
