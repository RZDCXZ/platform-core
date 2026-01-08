"use server";

import { revalidatePath } from "next/cache";

import { achievementTypeErrCodes } from "@/constants";
import {
  createAchievementType,
  CreateAchievementTypeDto,
  safeDeleteAchievementType,
  updateAchievementType,
  UpdateAchievementTypeDto,
} from "@/features/achievement-type";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createAchievementTypeAction = makeAction(
  async (dto: CreateAchievementTypeDto, isRevalidate = true) => {
    const res = await createAchievementType(dto);
    if (isRevalidate) {
      revalidatePath(routes.apps.ach.type.path);
    }
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.ach.type.create] },
  },
);

export const updateAchievementTypeAction = makeAction(
  async (id: string, dto: UpdateAchievementTypeDto) => {
    const res = await updateAchievementType(id, dto);
    revalidatePath(routes.apps.ach.type.path);
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.ach.type.edit] },
  },
);

export const deleteAchievementTypeAction = makeAction(
  async (id: string) => {
    await safeDeleteAchievementType(id);
    revalidatePath(routes.apps.ach.type.path);
  },
  {
    permission: { requiredPermissions: [permissions.ach.type.delete] },
    customErrorCodes: achievementTypeErrCodes,
  },
);
