"use server";

import { revalidatePath } from "next/cache";

import { triggerErrCodes } from "@/constants";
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
import {
  listFigurines,
  createFigurine,
  updateFigurine,
  deleteFigurine,
  type ListFigurinesQuery,
  type UpdateFigurineDto,
  type CreateFigurineDto,
} from "@/features/figurine";
import {
  createTrigger,
  deleteTrigger,
  listTriggers,
  type ListTriggersQuery,
  updateTrigger,
  type UpdateTriggerDto,
  type CreateTriggerDto,
} from "@/features/trigger";
import { listVoices } from "@/features/voice";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllTags = makeAction(
  async (query: ListTagsQuery) => {
    const res = await listTags({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const listAllTunedLlm = makeAction(
  async (query: ListTunedLlmQuery) => {
    const res = await listTunedLlm({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const listAllVoices = makeAction(
  async (query: ListVoiceQuery) => {
    const res = await listVoices({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const listAllCharacters = makeAction(
  async (query: ListCharactersQuery) => {
    const res = await listCharacters(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const createCharacterAction = makeAction(
  async (dto: CreateCharacterDto) => {
    const created = await createCharacter(dto);
    revalidatePath(routes.apps.dce.character.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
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
      requiredPermissions: [permissions.dce.edit],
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
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

export const listAllSeries = makeAction(
  async () => {
    const res = await listDeviceSeries({ limit: 1000 });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const listTriggersAction = makeAction(
  async (target: string, query?: ListTriggersQuery) => {
    const res = await listTriggers({
      target,
      limit: 1000,
      count: false,
      type: ["CHARACTER", "CHARACTER_AD", "CHARACTER_SKIN"],
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const deleteTriggerAction = makeAction(
  async (id: string) => {
    await deleteTrigger(id);
    revalidatePath(routes.apps.dce.character.triggerInfo.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

export const updateTriggerAction = makeAction(
  async (id: string, dto: UpdateTriggerDto) => {
    const updated = await updateTrigger(id, dto);
    revalidatePath(routes.apps.dce.character.triggerInfo.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
    customErrorCodes: triggerErrCodes,
  },
);

export const createTriggerAction = makeAction(
  async (dto: CreateTriggerDto) => {
    const created = await createTrigger(dto);
    revalidatePath(routes.apps.dce.character.triggerInfo.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
    customErrorCodes: triggerErrCodes,
  },
);

export const listFigurinesAction = makeAction(
  async (query?: ListFigurinesQuery) => {
    const res = await listFigurines({
      limit: 1000,
      count: false,
      ...query,
    });

    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const updateFigurineAction = makeAction(
  async (id: string, dto: UpdateFigurineDto) => {
    const updated = await updateFigurine(id, dto);
    revalidatePath(routes.apps.dce.character.figurineInfo.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const createFigurineAction = makeAction(
  async (dto: CreateFigurineDto) => {
    const created = await createFigurine(dto);
    revalidatePath(routes.apps.dce.character.figurineInfo.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const deleteFigurineAction = makeAction(
  async (id: string) => {
    await deleteFigurine(id);
    revalidatePath(routes.apps.dce.character.figurineInfo.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);
