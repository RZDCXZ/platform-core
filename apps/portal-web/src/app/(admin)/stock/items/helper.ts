import { lodash } from "@repo/ts-utils/lodash";

import type {
  DeviceSeries,
  DeviceStockStatus,
  ListDeviceQuery,
} from "@/features/device";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
  allSeries: DeviceSeries[],
): ListDeviceQuery => {
  const { stockStatus, stockReseller, seriesId, ...rest } = searchParams;
  let filterSeriesIds: string[] = [];
  if (seriesId) {
    filterSeriesIds = lodash.isArray(seriesId) ? seriesId : [seriesId];
  }
  const allSeriesIds = allSeries.map((item) => item.id);
  const validSeriesIds = allSeriesIds.filter((id) =>
    filterSeriesIds.includes(id),
  );
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...(stockStatus
      ? {
          "stockState.status": lodash.isArray(stockStatus)
            ? (stockStatus as DeviceStockStatus[])
            : ([stockStatus] as DeviceStockStatus[]),
        }
      : {}),
    ...(stockReseller
      ? {
          "stockState.reseller": lodash.isArray(stockReseller)
            ? stockReseller
            : [stockReseller],
        }
      : {}),
    ...rest,
    seriesId: validSeriesIds.length > 0 ? validSeriesIds : allSeriesIds,
  };
};
