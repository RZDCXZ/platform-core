"use server";

import { pal } from "src/lib/sdk";

import { IResponsePaginated } from "@/types/actions";

import { toPodcast } from "./dto";

import type {
  CreatePodcastDto,
  listPodcastQuery,
  Podcast,
  UpdatePodcastDto,
} from "./type";

export async function listPodcast(
  query: listPodcastQuery = {},
): Promise<IResponsePaginated<Podcast>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pal.listPodcasts({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toPodcast),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createPodcast(
  podcast: CreatePodcastDto,
): Promise<Podcast> {
  const res = await pal.createPodcast({
    body: podcast,
  });
  return toPodcast(res.data);
}

export async function updatePodcast(
  podcast: UpdatePodcastDto,
  podcastId: string,
): Promise<Podcast> {
  const res = await pal.updatePodcast({
    body: podcast,
    path: {
      podcastId,
    },
  });
  return toPodcast(res.data);
}

export async function deletePodcast(podcastId: string): Promise<void> {
  const res = await pal.deletePodcast({
    path: {
      podcastId,
    },
  });
  return res.data;
}
