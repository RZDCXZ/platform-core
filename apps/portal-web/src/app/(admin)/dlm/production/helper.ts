import { lodash } from "@repo/ts-utils/lodash";

import { ListDeviceGenRecordsQuery } from "@/features/device-gen-record";
import { parsePaginationParams } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
  defaults: {
    mfrIds: string[];
    sellerIds: string[];
    seriesIds: string[];
    skus: string[];
  },
): ListDeviceGenRecordsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const { mfrId, sellerId, seriesId, sku, ...rest } = searchParams;
  const { mfrIds, sellerIds, seriesIds, skus } = defaults;

  return {
    offset,
    limit: limit || 20, // 默认每页20条
    sort: (searchParams.sort ??
      "-createAt") as ListDeviceGenRecordsQuery["sort"],
    mfrId: mfrId ? (lodash.isArray(mfrId) ? mfrId : [mfrId]) : mfrIds,
    sellerId: sellerId
      ? lodash.isArray(sellerId)
        ? sellerId
        : [sellerId]
      : sellerIds,
    seriesId: seriesId
      ? lodash.isArray(seriesId)
        ? seriesId
        : [seriesId]
      : seriesIds,
    sku: sku ? (lodash.isArray(sku) ? sku : [sku]) : skus,
    ...rest,
  };
};
