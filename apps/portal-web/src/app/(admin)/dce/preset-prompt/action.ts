"use server";

import { revalidatePath } from "next/cache";

import { presetPromptErrCodes } from "@/constants";
import {
  createPresetPrompt,
  CreatePresetPromptDto,
  deletePresetPrompt,
  updatePresetPrompt,
  UpdatePresetPromptDto,
} from "@/features/preset-prompt";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createPresetPromptAction = makeAction(
  async (dto: CreatePresetPromptDto) => {
    const created = await createPresetPrompt(dto);
    revalidatePath(routes.apps.dce.presetPrompt.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
    customErrorCodes: presetPromptErrCodes,
  },
);

export const deletePresetPromptAction = makeAction(
  async (id: string) => {
    await deletePresetPrompt(id);
    revalidatePath(routes.apps.dce.presetPrompt.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
    customErrorCodes: presetPromptErrCodes,
  },
);

export const updatePresetPromptAction = makeAction(
  async (id: string, data: UpdatePresetPromptDto) => {
    const res = await updatePresetPrompt(id, data);
    revalidatePath(routes.apps.dce.presetPrompt.index.path, "layout");
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
    customErrorCodes: presetPromptErrCodes,
  },
);
