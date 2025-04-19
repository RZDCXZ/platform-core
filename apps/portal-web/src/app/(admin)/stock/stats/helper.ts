import { lodash } from '@repo/ts-utils/lodash';
import { parse } from 'qs';

import dayjs from '@/dayjs-config';
import type { DeviceMfr, DeviceSeller, DeviceSeries } from '@/features/device';
import type { StockTimelineQuery } from '@/features/stock';
import { generateQueryString } from '@/helpers/search';
import type { SearchParamsType } from '@/types/search';

export const toStatsQuery = (
  searchParams: SearchParamsType,
  allSeries: DeviceSeries[],
): StockTimelineQuery => {
  const startTime = dayjs()
    .subtract(15, 'day')
    .startOf('day')
    .format('YYYY-MM-DD');
  const endTime = dayjs().endOf('day').format('YYYY-MM-DD');
  const timezone = dayjs.tz.guess();

  const { seriesNo, sellerNo, mfrNo, ...rest } = searchParams;
  let filterSeriesNos: number[] = [];
  let filtersellerNos: number[] = [];
  let filtermfrNos: number[] = [];
  if (seriesNo) {
    filterSeriesNos = lodash.isArray(seriesNo)
      ? seriesNo.map(Number)
      : [Number(seriesNo)];
  }
  const allSeriesNos = allSeries.map((item) => item.seriesNo);
  const validSeriesNos = allSeriesNos.filter((no) =>
    filterSeriesNos.includes(no),
  );

  if (sellerNo) {
    filtersellerNos = lodash.isArray(sellerNo)
      ? sellerNo.map(Number)
      : [Number(sellerNo)];
  }

  if (mfrNo) {
    filtermfrNos = lodash.isArray(mfrNo) ? mfrNo.map(Number) : [Number(mfrNo)];
  }

  return {
    ...rest,
    startTime,
    endTime,
    timezone,
    sellerNo: filtersellerNos.length > 0 ? filtersellerNos : undefined,
    mfrNo: filtermfrNos.length > 0 ? filtermfrNos : undefined,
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
    ['lotNo', 'mfrWeek'],
    ['seriesNo', 'seriesId'],
    ['sku', 'sku'],
    ['reseller', 'stockReseller'],
    ['mfrNo', 'mfrId'],
    ['sellerNo', 'sellerId'],
  ]);

  const itemsParams = Object.fromEntries(
    Object.entries(params)
      .filter(([key, value]) => Boolean(value) && keys.has(key))

      .map(([key, value]) => {
        if (key === 'mfrNo') {
          const mfrIds = mfrs
            .filter((mfr) =>
              (lodash.isArray(value) ? value : [value]).includes(
                mfr.mfrNo.toString(),
              ),
            )
            .map((mfr) => mfr.id);
          return ['mfrId', mfrIds];
        }
        if (key === 'sellerNo') {
          const sellerIds = sellers
            .filter((seller) =>
              (lodash.isArray(value) ? value : [value]).includes(
                seller.sellerNo.toString(),
              ),
            )
            .map((seller) => seller.id);
          return ['sellerId', sellerIds];
        }
        if (key === 'seriesNo') {
          const seriesIds = series
            .filter((s) =>
              (lodash.isArray(value) ? value : [value]).includes(
                s.seriesNo.toString(),
              ),
            )
            .map((s) => s.id);
          return ['seriesId', seriesIds];
        }

        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 允许这里使用非空断言
        return [keys.get(key)!, value];
      }),
  );
  return generateQueryString(itemsParams);
};
