"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toTag } from "./dto";

import type { CreateTagDto, ListTagsQuery, Tag, UpdateTagDto } from "./type";

export async function listTags(
  query: ListTagsQuery = {},
): Promise<IResponsePaginated<Tag>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listTags({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toTag),
    total: _total !== null ? Number(_total) : 0,
  };
}
export async function createTag(dto: CreateTagDto): Promise<Tag> {
  const res = await pal.createTag({
    body: dto,
  });
  return toTag(res.data);
}

export async function updateTag(id: string, dto: UpdateTagDto): Promise<Tag> {
  const res = await pal.updateTag({
    path: {
      tagId: id,
    },
    body: dto,
  });
  return toTag(res.data);
}

export async function deleteTag(id: string): Promise<void> {
  await pal.deleteTag({
    path: {
      tagId: id,
    },
  });
}
