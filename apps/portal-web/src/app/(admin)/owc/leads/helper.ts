import { isArray } from "lodash";

import type { ListLeadsQuery } from "@/features/website-content";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const toQuery = (searchParams: SearchParamsType): ListLeadsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const timeRange = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !key.startsWith("createAt."),
    ),
  );
  const sort = isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  return {
    offset,
    limit: limit || 20,
    ...restParams,
    ...timeRange,
    sort: (sort as ListLeadsQuery["sort"]) || "-createAt",
  };
};
