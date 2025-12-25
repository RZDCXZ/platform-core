import { isArray } from "lodash";
import { parse } from "qs";

import dayjs from "@/dayjs-config";
import { DeviceMfr } from "@/features/device-mfr";
import { DeviceSeller } from "@/features/device-seller";
import { DeviceSeries } from "@/features/device-series";
import type { StockTimelineQuery } from "@/features/stock";
import { generateQueryString } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const toStatsQuery = (
  searchParams: SearchParamsType,
  allSeries: DeviceSeries[],
  allSellers: DeviceSeller[],
  allMfrs: DeviceMfr[],
): StockTimelineQuery => {
  const startTime = dayjs()
    .subtract(15, "day")
    .startOf("day")
    .format("YYYY-MM-DD");
  const endTime = dayjs().endOf("day").format("YYYY-MM-DD");
  const timezone = dayjs.tz.guess();

  const { seriesNo, sellerNo, mfrNo, reseller, ...rest } = searchParams;
  let filterSeriesNos: number[] = [];
  let filterSellerNos: number[] = [];
  let filterMfrNos: number[] = [];
  let filterResellerIds: string[] = [];

  if (seriesNo) {
    filterSeriesNos = isArray(seriesNo)
      ? seriesNo.map(Number)
      : [Number(seriesNo)];
  }
  const allSeriesNos = allSeries.map((item) => item.seriesNo);
  const validSeriesNos = allSeriesNos.filter((no) =>
    filterSeriesNos.includes(no),
  );

  if (sellerNo) {
    filterSellerNos = isArray(sellerNo)
      ? sellerNo.map(Number)
      : [Number(sellerNo)];
  }
  const allSellerNos = allSellers.map((item) => item.sellerNo);
  const validSellerNos = allSellerNos.filter((no) =>
    filterSellerNos.includes(no),
  );

  if (mfrNo) {
    filterMfrNos = isArray(mfrNo) ? mfrNo.map(Number) : [Number(mfrNo)];
  }
  const allMfrNos = allMfrs.map((item) => item.mfrNo);
  const validMfrNos = allMfrNos.filter((no) =>
    filterMfrNos.includes(no),
  );

  if (reseller) {
    filterResellerIds = isArray(reseller)
      ? reseller.map(String)
      : [String(reseller)];
  }

  return {
    ...rest,
    startTime,
    endTime,
    timezone,
    sellerNo: validSellerNos.length > 0 ? validSellerNos : allSellerNos,
    mfrNo: validMfrNos.length > 0 ? validMfrNos : allMfrNos,
    reseller: filterResellerIds.length > 0 ? filterResellerIds : [],
    seriesNo: validSeriesNos.length > 0 ? validSeriesNos : allSeriesNos,
  };
};

export const generateItemsQueryString = (
  searchParams: URLSearchParams,
  sellers: DeviceSeller[],
  mfrs: DeviceMfr[],
  series: DeviceSeries[],
): string => {
  const params = parse(searchParams.toString(), {
    ignoreQueryPrefix: true,
  });
  const keys = new Map<string, string>([
    ["lotNo", "mfrWeek"],
    ["seriesNo", "seriesId"],
    ["sku", "sku"],
    ["reseller", "stockReseller"],
    ["mfrNo", "mfrId"],
    ["sellerNo", "sellerId"],
  ]);

  const itemsParams = Object.fromEntries(
    Object.entries(params)
      .filter(([key, value]) => Boolean(value) && keys.has(key))

      .map(([key, value]) => {
        if (key === "mfrNo") {
          const mfrIds = mfrs
            .filter((mfr) =>
              (isArray(value) ? value : [value]).includes(mfr.mfrNo.toString()),
            )
            .map((mfr) => mfr.id);
          return ["mfrId", mfrIds];
        }
        if (key === "sellerNo") {
          const sellerIds = sellers
            .filter((seller) =>
              (isArray(value) ? value : [value]).includes(
                seller.sellerNo.toString(),
              ),
            )
            .map((seller) => seller.id);
          return ["sellerId", sellerIds];
        }
        if (key === "seriesNo") {
          const seriesIds = series
            .filter((s) =>
              (isArray(value) ? value : [value]).includes(
                s.seriesNo.toString(),
              ),
            )
            .map((s) => s.id);
          return ["seriesId", seriesIds];
        }

        return [keys.get(key)!, value];
      }),
  );
  return generateQueryString(itemsParams);
};
