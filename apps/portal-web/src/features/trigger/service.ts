import { pal } from "src/lib/sdk";

import { type IResponsePaginated } from "@/types/actions";

import { toTrigger } from "./dto";
import {
  type CreateTriggerDto,
  type ListTriggersQuery,
  type Trigger,
  type UpdateTriggerDto,
} from "./types";

export async function listTriggers(
  query: ListTriggersQuery = {},
): Promise<IResponsePaginated<Trigger>> {
  const { limit, offset, sort, count, ...filter } = query;
  const res = await pal.listTriggers({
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
    result: res.data.map(toTrigger),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function updateTrigger(triggerId: string, dto: UpdateTriggerDto) {
  const res = await pal.updateTrigger({
    path: { searchCriteria: triggerId },
    body: dto,
  });
  return res.data;
}

export async function createTrigger(dto: CreateTriggerDto): Promise<Trigger> {
  const res = await pal.createTrigger({ body: dto });
  return toTrigger(res.data);
}

export async function deleteTrigger(triggerId: string): Promise<void> {
  const res = await pal.deleteTrigger({ path: { searchCriteria: triggerId } });
  return res.data;
}

export async function getTrigger(triggerId: string): Promise<Trigger> {
  const res = await pal.getTrigger({ path: { searchCriteria: triggerId } });
  return toTrigger(res.data);
}
