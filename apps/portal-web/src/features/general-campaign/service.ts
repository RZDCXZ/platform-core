"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toGeneralCampaign } from "./dto";
import {
  CreateGeneralCampaignDto,
  GeneralCampaign,
  ListGeneralCampaignQuery,
  UpdateGeneralCampaignDto,
} from "./type";

export async function listGeneralCampaigns(
  query: ListGeneralCampaignQuery = {},
): Promise<IResponsePaginated<GeneralCampaign>> {
  const { limit, offset, count, sort, ...filter } = query;
  const res = await pal.listGeneralCampaign({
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
    result: res.data.map(toGeneralCampaign),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function suggestGeneralCampaignGtmLabels(): Promise<string[]> {
  const res = await pal.suggestGeneralCampaignGtmLabels({
    query: {
      _limit: 1000,
      _count: false,
    },
  });
  return res.data;
}

export async function deleteGeneralCampaign(
  generalCampaignId: string,
): Promise<void> {
  await pal.deleteGeneralCampaign({ path: { generalCampaignId } });
}

export async function createGeneralCampaign(
  dto: CreateGeneralCampaignDto,
): Promise<GeneralCampaign> {
  const res = await pal.createGeneralCampaign({ body: dto });
  return toGeneralCampaign(res.data);
}

export async function updateGeneralCampaign(
  generalCampaignId: string,
  dto: UpdateGeneralCampaignDto,
): Promise<GeneralCampaign> {
  const res = await pal.updateGeneralCampaign({
    path: { generalCampaignId },
    body: dto,
  });
  return toGeneralCampaign(res.data);
}
