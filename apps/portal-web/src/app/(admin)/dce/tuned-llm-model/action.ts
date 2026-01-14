"use server";

import { revalidatePath } from "next/cache";

import { tunedLlmErrCodes } from "@/constants";
import {
  createTunedLlm,
  safeDeleteTunedLlm,
  updateTunedLlm,
} from "@/features/tuned-llm";
import type {
  CreateTunedLLMDto,
  UpdateTunedLLMDto,
} from "@/features/tuned-llm";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createTunedLlmModelAction = makeAction(
  async (dto: CreateTunedLLMDto) => {
    const created = await createTunedLlm(dto);
    revalidatePath(routes.apps.dce.tunedLlmModel.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
    customErrorCodes: tunedLlmErrCodes,
  },
);

export const updateTunedLlmModelAction = makeAction(
  async (id: string, dto: UpdateTunedLLMDto) => {
    const updated = await updateTunedLlm(id, dto);
    revalidatePath(routes.apps.dce.tunedLlmModel.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
    customErrorCodes: tunedLlmErrCodes,
  },
);

export const deleteTunedLlmModelAction = makeAction(
  async (tunedLlmModelId: string) => {
    await safeDeleteTunedLlm(tunedLlmModelId);
    revalidatePath(routes.apps.dce.tunedLlmModel.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
    customErrorCodes: tunedLlmErrCodes,
  },
);
