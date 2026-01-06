"use server";

import { revalidatePath } from "next/cache";

import {
  createAchievement,
  CreateAchievementDto,
  deleteAchievement,
  updateAchievement,
  UpdateAchievementDto,
} from "@/features/achievement";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createAchievementAction = makeAction(
  async (dto: CreateAchievementDto, isRevalidate = true) => {
    const res = await createAchievement(dto);
    if (isRevalidate) {
      revalidatePath(routes.apps.ach.config.path);
    }
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.ach.config.create] },
  },
);

export const updateAchievementAction = makeAction(
  async (id: string, dto: UpdateAchievementDto) => {
    const res = await updateAchievement(id, dto);
    revalidatePath(routes.apps.ach.config.path);
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.ach.config.edit] },
  },
);

export const deleteAchievementAction = makeAction(
  async (id: string) => {
    await deleteAchievement(id);
    revalidatePath(routes.apps.ach.config.path);
    return { success: true };
  },
  {
    permission: { requiredPermissions: [permissions.ach.config.delete] },
  },
);
