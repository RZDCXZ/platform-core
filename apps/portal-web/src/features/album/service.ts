"use server";

import { pal } from "src/lib/sdk";

import { toAudioTrack } from "@/features/audio-track";
import type { AudioTrack } from "@/features/audio-track/type";
import { IResponsePaginated } from "@/types/actions";

import { toAlbum } from "./dto";

import type {
  ListAlbumQuery,
  Album,
  UpdateAlbumDto,
  CreateAlbumDto,
} from "./type";

export async function listAlbums(
  query: ListAlbumQuery = {},
): Promise<IResponsePaginated<Album>> {
  const { limit, offset = 0, sort, ...filter } = query;
  const res = await pal.listAlbums({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toAlbum),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function updateAlbum(
  albumId: string,
  dto: UpdateAlbumDto,
): Promise<Album> {
  const res = await pal.updateAlbum({
    path: {
      albumId,
    },
    body: dto,
  });
  return toAlbum(res.data);
}

export async function createAlbum(dto: CreateAlbumDto): Promise<Album> {
  const res = await pal.createAlbum({
    body: dto,
  });
  return toAlbum(res.data);
}

export async function deleteAlbum(id: string): Promise<void> {
  const res = await pal.deleteAlbum({
    path: {
      albumId: id,
    },
  });
  return res.data;
}

export async function listAlbumTracks(
  albumId: string,
  query?: { _limit?: number; _offset?: number; _count?: boolean },
): Promise<AudioTrack[]> {
  const res = await pal.listAlbumTracks({
    path: { albumId },
    query,
  });
  return res.data.map(toAudioTrack);
}

export async function addAlbumTrack(
  albumId: string,
  audioTrackId: string,
): Promise<AudioTrack> {
  const res = await pal.addAlbumTrack({
    path: { albumId },
    body: { audioTrackId },
  });
  return toAudioTrack(res.data);
}

export async function removeAlbumTrack(
  albumId: string,
  audioTrackId: string,
): Promise<void> {
  await pal.removeAlbumTrack({
    path: { albumId, audioTrackId },
  });
}
