import type { ListUserFigurineTokensQuery } from "@/features/user-figurine-tokens";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
): ListUserFigurineTokensQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const sort = Array.isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  return {
    offset,
    limit,
    sort: (sort || "-createAt") as ListUserFigurineTokensQuery["sort"],
    count: true,
  };
};
