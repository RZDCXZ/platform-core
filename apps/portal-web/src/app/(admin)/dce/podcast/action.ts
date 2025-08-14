"use server";

import { revalidatePath } from "next/cache";

import type { ListTunedLlmQuery } from "@/features/character";
import { listTunedLlm } from "@/features/character";
import type {
  CreatePodcastDto,
  listPodcastQuery,
  UpdatePodcastDto,
} from "@/features/podcast";
import {
  createPodcast,
  deletePodcast,
  listPodcast,
  updatePodcast,
} from "@/features/podcast";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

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

export const listAllPodcasts = makeAction(
  async (query: listPodcastQuery) => {
    const res = await listPodcast(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const createPodcastAction = makeAction(
  async (dto: CreatePodcastDto) => {
    const created = await createPodcast(dto);
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const updatePodcastAction = makeAction(
  async (id: string, dto: UpdatePodcastDto) => {
    const updated = await updatePodcast(dto, id);
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const deletePodcastAction = makeAction(
  async (id: string) => {
    await deletePodcast(id);
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);
