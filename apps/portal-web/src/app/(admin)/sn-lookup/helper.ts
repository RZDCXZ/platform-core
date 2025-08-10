import { ymdhms } from "@repo/ts-utils/helpers";

import dayjs from "@/dayjs-config";
import type {
  DeviceLogType,
  ListDeviceLogsByTimelineQuery,
} from "@/features/device-logs";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const convertToLocalDateTime = (value: Date | string) =>
  ymdhms(dayjs(value).toDate());

export const toLogQuery = (
  searchParams: SearchParamsType,
  options?: {
    gearId?: string,
    userId?: string,
  }
): {
  gearIds?: string[];
  userIds?: string[];
  sort?: ListDeviceLogsByTimelineQuery["sort"];
  type?: DeviceLogType[];
  datetime?: Date;
  limit?: number;
} => {
  const { gearId, userId } = options ?? {};
  const { datetime, type, pageSize, ...rest } = searchParams;
  const { limit } = parsePaginationParams({ pageSize });
  return {
    ...rest,
    gearIds: gearId ? [gearId] : undefined,
    userIds: userId ? [userId] : undefined,
    limit,
    datetime: datetime ? new Date(Number(datetime)) : undefined,
    type: type
      ? ((Array.isArray(type) ? type : [type]) as DeviceLogType[])
      : undefined,
  };
};
