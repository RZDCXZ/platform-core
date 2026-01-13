"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toMembership } from "./dto";
import {
  ListMembershipsQuery,
  Membership,
  RedeemByCodeDto,
  RedeemByGicCodeDto,
} from "./type";
import { toCampaign } from "../campaign";
import { toGeneralCampaign } from "../general-campaign";

export async function listMemberships(
  query: ListMembershipsQuery = {},
): Promise<IResponsePaginated<Membership>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listMemberships({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toMembership),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function getMembershipByUser(uid: string) {
  const res = await pal.getMembershipByUser({
    body: {
      uid,
    },
  });
  return toMembership(res.data);
}

export async function redeemMembershipByCode(dto: RedeemByCodeDto) {
  const res = await pal.redeemMembershipByCode({
    body: dto,
  });
  return toCampaign(res.data.campaign);
}

export async function redeemMembershipByGicCode(dto: RedeemByGicCodeDto) {
  const res = await pal.redeemMembershipByGicCode({
    body: dto,
  });
  return toGeneralCampaign(res.data.generalCampaign);
}
