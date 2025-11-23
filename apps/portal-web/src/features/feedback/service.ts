import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toFeedback } from "./dto";
import { Feedback, ListFeedbackQuery } from "./type";

export async function listFeedback(
  query: ListFeedbackQuery,
): Promise<IResponsePaginated<Feedback>> {
  const { limit, offset = 0, sort, count = true, ...filter } = query;
  const res = await pal.listFeedback({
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
    result: res.data.map(toFeedback),
    total: _total != null ? Number(_total) : 0,
  };
}
