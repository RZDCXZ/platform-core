"use server";

import { revalidatePath } from "next/cache";

import type {
  CreateCharacterDto,
  ListCharactersQuery,
  ListTagsQuery,
  ListTunedLlmQuery,
  ListVoiceQuery,
  UpdateCharacterDto,
} from "@/features/character";
import {
  createCharacter,
  deleteCharacter,
  listCharacters,
  listTags,
  listTunedLlm,
  updateCharacter,
} from "@/features/character";
import { listDeviceSeries } from "@/features/device-series";
import { listVoices } from "@/features/voice";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/routes";

export const listAllTags = makeAction(
  async (query: ListTagsQuery) => {
    const res = await listTags({ limit: 1000, ...query });
    return res.result;
  },
  { permission: { requiredRoles: [...permissions.dce.view] } },
);

export const listAllTunedLlm = makeAction(
  async (query: ListTunedLlmQuery) => {
    const res = await listTunedLlm({ limit: 1000, ...query });
    return res.result;
  },
  { permission: { requiredRoles: [...permissions.dce.view] } },
);

export const listAllVoices = makeAction(
  async (query: ListVoiceQuery) => {
    const res = await listVoices({ limit: 1000, ...query });
    return res.result;
  },
  { permission: { requiredRoles: [...permissions.dce.view] } },
);

export const listAllCharacters = makeAction(
  async (query: ListCharactersQuery) => {
    const res = await listCharacters(query);
    return res;
  },
  { permission: { requiredRoles: [...permissions.dce.view] } },
);

export const createCharacterAction = makeAction(
  async (dto: CreateCharacterDto) => {
    const created = await createCharacter(dto);
    revalidatePath(routes.apps.dce.character.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredRoles: permissions.dce.create,
    },
  },
);

export const updateCharacterAction = makeAction(
  async (id: string, dto: UpdateCharacterDto) => {
    const updated = await updateCharacter(id, dto);
    revalidatePath(routes.apps.dce.character.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredRoles: permissions.dce.edit,
    },
  },
);

export const deleteCharacterAction = makeAction(
  async (id: string) => {
    await deleteCharacter(id);
    revalidatePath(routes.apps.dce.character.index.path, "layout");
  },
  {
    permission: {
      requiredRoles: permissions.dce.delete,
    },
  },
);

export const listAllSeries = makeAction(
  async () => {
    const res = await listDeviceSeries({ limit: 1000 });
    return res.result;
  },
  { permission: { requiredRoles: [...permissions.dce.edit] } },
);
