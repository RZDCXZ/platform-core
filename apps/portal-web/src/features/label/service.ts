import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toLabel } from "./dto";
import { Label, ListLabelQuery } from "./type";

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
