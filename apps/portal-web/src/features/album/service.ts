"use server";

import { pal } from "src/lib/sdk";

import { IResponsePaginated } from "@/types/actions";

import { toAlbum } from "./dto";

import type { ListAlbumQuery, Album } from "./type";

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
