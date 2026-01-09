"use server";

import { revalidatePath } from "next/cache";

import { ttsModelErrCodes } from "@/constants";
import {
  createTtsModel,
  safeDeleteTtsModel,
  updateTtsModel,
} from "@/features/tts-model";
import type {
  CreateTtsModelDto,
  UpdateTtsModelDto,
} from "@/features/tts-model";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createTtsModelAction = makeAction(
  async (dto: CreateTtsModelDto) => {
    const created = await createTtsModel(dto);
    revalidatePath(routes.apps.dce.ttsModel.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const updateTtsModelAction = makeAction(
  async (id: string, dto: UpdateTtsModelDto) => {
    const updated = await updateTtsModel(id, dto);
    revalidatePath(routes.apps.dce.ttsModel.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const deleteTtsModelAction = makeAction(
  async (ttsModelId: string) => {
    await safeDeleteTtsModel(ttsModelId);
    revalidatePath(routes.apps.dce.ttsModel.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
    customErrorCodes: ttsModelErrCodes,
  },
);
