import { isArray } from "lodash";

import { ListGiftCardsQuery } from "@/features/gift-card";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
  defaults: {
    deviceSellerIds: string[];
    deviceMfrIds: string[];
  },
): ListGiftCardsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const { deviceSellerId, deviceMfrId, tags, ...rest } = searchParams;
  const { deviceMfrIds, deviceSellerIds } = defaults;
  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(rest).filter(([key]) => !/(\.start|\.end)$/.test(key)),
  );
  return {
    ...restParams,
    ...timeParams,
    offset,
    limit: limit ?? 20,
    deviceMfrId: deviceMfrId
      ? isArray(deviceMfrId)
        ? deviceMfrId
        : [deviceMfrId]
      : deviceMfrIds,
    deviceSellerId: deviceSellerId
      ? isArray(deviceSellerId)
        ? deviceSellerId
        : [deviceSellerId]
      : deviceSellerIds,
    tags: tags ? (isArray(tags) ? tags : [tags]) : undefined,
  };
};
