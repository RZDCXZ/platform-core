"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toCampaign } from "./dto";
import {
  Campaign,
  CreateCampaignDto,
  ListCampaignQuery,
  UpdateCampaignDto,
} from "./type";

export async function listCampaigns(
  query: ListCampaignQuery = {},
): Promise<IResponsePaginated<Campaign>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listCampaign({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toCampaign),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createCampaign(
  dto: CreateCampaignDto,
): Promise<Campaign> {
  const res = await pal.createCampaign({ body: dto });
  return toCampaign(res.data);
}

export async function updateCampaign(
  id: string,
  dto: UpdateCampaignDto,
): Promise<Campaign> {
  const res = await pal.updateCampaign({ path: { campaignId: id }, body: dto });
  return toCampaign(res.data);
}

export async function suggestGtmLabels(): Promise<string[]> {
  const res = await pal.suggestGtmLabels({
    query: {
      _limit: 1000,
      _count: false,
    },
  });
  return res.data;
}

export async function deleteCampaign(campaignId: string): Promise<void> {
  await pal.deleteCampaign({ path: { campaignId } });
}
