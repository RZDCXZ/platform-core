import { isArray } from "lodash";

import type {
  DeviceStockStatus,
  ListDeviceQuery,
} from "@/features/device";
import { DeviceMfr } from "@/features/device-mfr";
import { DeviceSeller } from "@/features/device-seller";
import { DeviceSeries } from "@/features/device-series";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
  allSeries: DeviceSeries[],
  allSellers: DeviceSeller[],
  allMfrs: DeviceMfr[],
): ListDeviceQuery => {
  const { stockStatus, stockReseller, seriesId, sellerId, mfrId, ...rest } = searchParams;
  let filterSeriesIds: string[] = [];
  let filterSellerIds: string[] = [];
  let filterMfrIds: string[] = [];
  if (seriesId) {
    filterSeriesIds = isArray(seriesId) ? seriesId : [seriesId];
  }
  const allSeriesIds = allSeries.map((item) => item.id);
  const validSeriesIds = allSeriesIds.filter((id) =>
    filterSeriesIds.includes(id),
  );
  if (sellerId) {
    filterSellerIds = isArray(sellerId) ? sellerId : [sellerId];
  }
  const allSellerIds = allSellers.map((item) => item.id);
  const validSellerIds = allSellerIds.filter((id) =>
    filterSellerIds.includes(id),
  );
  if (mfrId) {
    filterMfrIds = isArray(mfrId) ? mfrId : [mfrId];
  }
  const allMfrIds = allMfrs.map((item) => item.id);
  const validMfrIds = allMfrIds.filter((id) =>
    filterMfrIds.includes(id),
  );
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...(stockStatus
      ? {
          "stockState.status": isArray(stockStatus)
            ? (stockStatus as DeviceStockStatus[])
            : ([stockStatus] as DeviceStockStatus[]),
        }
      : {}),
    ...(stockReseller
      ? {
          "stockState.reseller": isArray(stockReseller)
            ? stockReseller
            : [stockReseller],
        }
      : {}),
    ...rest,
    seriesId: validSeriesIds.length > 0 ? validSeriesIds : allSeriesIds,
    sellerId: validSellerIds.length > 0 ? validSellerIds : allSellerIds,
    mfrId: validMfrIds.length > 0 ? validMfrIds : allMfrIds,
  };
};
