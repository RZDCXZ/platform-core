"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toAudioTrack } from "./dto";
import {
  AudioTrack,
  CreateAudioTrackDto,
  ListAudioTrackQuery,
  SuggestTagsQuery,
  UpdateAudioTrackDto,
} from "./type";

export async function listAudioTrack(
  query: ListAudioTrackQuery,
): Promise<IResponsePaginated<AudioTrack>> {
  const { limit = 10, offset = 0, sort, count = true, ...filter } = query;
  const res = await pal.listAudioTracks({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toAudioTrack),
    total: _total != null ? Number(_total) : 0,
  };
}

export async function listSuggestTags(query: SuggestTagsQuery) {
  const { limit = 10, offset = 0, count = true } = query;
  const res = await pal.suggestTags({
    query: { _limit: limit, _offset: offset, _count: count },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data,
    total: _total != null ? Number(_total) : 0,
  };
}

export async function createAudioTrack(
  dto: CreateAudioTrackDto,
): Promise<AudioTrack> {
  const res = await pal.createAudioTrack({
    body: dto,
  });
  return toAudioTrack(res.data);
}

export async function updateAudioTrack(
  id: string,
  dto: UpdateAudioTrackDto,
): Promise<AudioTrack> {
  const res = await pal.updateAudioTrack({
    path: {
      audioTrackId: id,
    },
    body: dto,
  });
  return toAudioTrack(res.data);
}

// 删除曲库
export async function deleteAudioTrack(id: string): Promise<void> {
  const res = await pal.deleteAudioTrack({
    path: {
      audioTrackId: id,
    },
  });
  return res.data;
}
