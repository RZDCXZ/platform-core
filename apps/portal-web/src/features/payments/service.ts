"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toPayments } from "./dto";

import type { ListPaymentsQuery, Payment } from "./type";

export async function listPayments(
  query: ListPaymentsQuery = {},
): Promise<IResponsePaginated<Payment>> {
  const { _limit = 10, _offset = 0, _sort, ...filter } = query;
  const res = await pal.listPayments({
    query: {
      _limit,
      _offset,
      _sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: toPayments(res.data),
    total: _total !== null ? Number(_total) : 0,
  };
}
