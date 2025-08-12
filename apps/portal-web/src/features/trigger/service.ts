import { pal } from "src/lib/sdk";

import { type IResponsePaginated } from "@/types/actions";

import { toTrigger } from "./dto";
import {
  type CreateTriggerDto,
  type ListTriggersQuery,
  type Trigger,
  type UpdateTriggerDto,
  type TriggerWebsiteSettings,
} from "./types";

import type {
  CreateTriggerDto as BackendCreateTriggerDto,
  UpdateTriggerDto as BackendUpdateTriggerDto,
  TriggerWebsiteSettings as BackendTriggerWebsiteSettings,
} from "@haivivi/pal-sdk-ts-fetch";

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
// 把前端的h200转成后端需要的h201
function mapWebsiteSettingsToBackend(
  settings?: TriggerWebsiteSettings,
): BackendTriggerWebsiteSettings | undefined {
  if (!settings) return undefined;
  const { type, h200, redirectTo } = settings;
  if (type === "H200") {
    return {
      type: "H201",
      h201: h200 || undefined,
      redirectTo,
    } as BackendTriggerWebsiteSettings;
  }
  if (type === "REDIRECT") {
    return { type: "REDIRECT", redirectTo } as BackendTriggerWebsiteSettings;
  }
  return undefined;
}

export async function updateTrigger(triggerId: string, dto: UpdateTriggerDto) {
  const body: BackendUpdateTriggerDto = {
    ...dto,
    websiteSettings: mapWebsiteSettingsToBackend(dto.websiteSettings),
  };
  const res = await pal.updateTrigger({
    path: { searchCriteria: triggerId },
    body,
  });
  return toTrigger(res.data);
}

export async function createTrigger(dto: CreateTriggerDto): Promise<Trigger> {
  const body: BackendCreateTriggerDto = {
    ...dto,
    websiteSettings: mapWebsiteSettingsToBackend(dto.websiteSettings),
  };
  const res = await pal.createTrigger({ body });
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
