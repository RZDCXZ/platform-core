import { ListDeviceGiftCardsQuery } from "@/features/device-gift-card";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
): ListDeviceGiftCardsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !/(\.start|\.end)$/.test(key),
    ),
  );
  return {
    ...searchParams,
    offset: offset,
    limit: limit,
    sort: "-createAt",
    ...timeParams,
    ...restParams,
  };
};
