import { ListPlansQuery } from "@/features/plan";
import { parsePaginationParams, parseToArray } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";

export const toQuery = (searchParams: SearchParamsType): ListPlansQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);

  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
    channels: parseToArray(searchParams.channels),
  };
};
