"use server";

import { revalidatePath } from "next/cache";

import type {
  CreateVoiceDto,
  ListVoiceQuery,
  UpdateVoiceDto,
} from "@/features/voice";
import { listVoices } from "@/features/voice";
import {
  createVoice,
  deleteVoice,
  listTTSModels,
  updateVoice,
} from "@/features/voice/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllVoices = makeAction(
  async (query: ListVoiceQuery) => {
    const res = await listVoices(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const deleteVoiceById = makeAction(
  async (id: string) => {
    await deleteVoice(id);
    revalidatePath(routes.apps.dce.voice.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

export const createVoiceWithBaseInfo = makeAction(
  async (dto: CreateVoiceDto) => {
    const created = await createVoice(dto);
    revalidatePath(routes.apps.dce.voice.index.path);
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const updateVoiceAction = makeAction(
  async (id: string, dto: UpdateVoiceDto) => {
    const updated = await updateVoice(id, dto);
    revalidatePath(routes.apps.dce.voice.index.path);
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const deleteVoicesAction = makeAction(
  async (id: string) => {
    await deleteVoice(id);
    revalidatePath(routes.apps.dce.voice.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

export const listAllTTSModels = makeAction(
  async () => {
    const res = await listTTSModels({ limit: 1000 });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.edit] } },
);
