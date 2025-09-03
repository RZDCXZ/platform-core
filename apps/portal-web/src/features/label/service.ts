"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toLabel } from "./dto";
import { Label, ListLabelQuery, CreateLabelDto, UpdateLabelDto } from "./type";

export async function listLabels(
  query: ListLabelQuery = {},
): Promise<IResponsePaginated<Label>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listLabels({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toLabel),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createLabel(label: CreateLabelDto): Promise<Label> {
  const res = await pal.createLabel({
    body: label,
  });
  return toLabel(res.data);
}

export async function updateLabel(
  id: string,
  label: UpdateLabelDto,
): Promise<Label> {
  const res = await pal.updateLabel({
    path: {
      labelId: id,
    },
    body: label,
  });
  return toLabel(res.data);
}

export async function deleteLabel(id: string): Promise<void> {
  const res = await pal.deleteLabel({
    path: {
      labelId: id,
    },
  });
  return res.data;
}
