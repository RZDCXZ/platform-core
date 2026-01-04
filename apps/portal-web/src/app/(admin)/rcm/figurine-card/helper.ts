import { ListFigurinesCardQuery } from "@/features/figurine-card";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
): ListFigurinesCardQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "10",
  });

  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !/(\.start|\.end)$/.test(key),
    ),
  );
  return {
    offset,
    limit,
    sort: "-createAt",
    ...restParams,
    ...timeParams,
  };
};
