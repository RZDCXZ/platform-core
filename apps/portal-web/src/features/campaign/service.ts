"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toCampaign } from "./dto";
import { Campaign, ListCampaignQuery } from "./type";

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
