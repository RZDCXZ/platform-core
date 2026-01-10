"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toSeries } from "./dto";
import {
  Series,
  CreateSeriesDto,
  ListSeriesQuery,
  UpdateSeriesDto,
} from "./type";

export async function listSeries(
  query: ListSeriesQuery,
): Promise<IResponsePaginated<Series>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listSeries({
    query: { _limit: limit, _offset: offset, _sort: sort, ...filter },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toSeries),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createSeries(dto: CreateSeriesDto): Promise<Series> {
  const res = await pal.createSeries({ body: dto });
  return toSeries(res.data);
}

export async function updateSeries(
  id: string,
  dto: UpdateSeriesDto,
): Promise<Series> {
  const res = await pal.updateSeries({
    path: { seriesId: id },
    body: dto,
  });
  return toSeries(res.data);
}

export async function deleteSeries(id: string): Promise<void> {
  await pal.deleteSeries({ path: { seriesId: id } });
}
