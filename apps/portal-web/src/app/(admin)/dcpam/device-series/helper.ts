import { ListDeviceSeriesQuery } from "@/features/device-series";
import { parsePaginationParams } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
): ListDeviceSeriesQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    sort: "-createAt",
    ...searchParams,
  };
};
