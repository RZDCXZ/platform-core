"use server";

import { revalidatePath } from "next/cache";

import {
  createTtsModel,
  deleteTtsModel,
  updateTtsModel,
} from "@/features/tts-model";
import type {
  CreateTtsModelDto,
  UpdateTtsModelDto,
} from "@/features/tts-model";
import { listVoices } from "@/features/voice/service";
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
    const voicesUsingModel = await listVoices({
      ttsModelId,
      limit: 1,
      count: false,
    });
    const voicesUsingBackup = await listVoices({
      ttsModelBackupId: ttsModelId,
      limit: 1,
      count: false,
    });

    if (
      voicesUsingModel.result.length > 0 ||
      voicesUsingBackup.result.length > 0
    ) {
      const error = new Error(
        "无法删除：有声音正在使用该声音模型（作为模型或备用模型）",
      );
      throw error;
    }

    await deleteTtsModel(ttsModelId);
    revalidatePath(routes.apps.dce.ttsModel.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);
