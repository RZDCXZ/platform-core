'use server';

import { pal } from '@/lib/sdk';

import type { ListDeviceLogsByTimelineQuery } from './dto';

export async function listDeviceLogsByTimeline(
  query: ListDeviceLogsByTimelineQuery,
) {
  const { limit = 10, sort = '-createAt', ...filter } = query;
  const res = await pal.listDeviceLogsByTimeline({
    query: {
      _limit: limit,
      _sort: sort,
      ...filter,
    },
  });
  return res.data;
}
