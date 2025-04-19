import { ymdhms } from "@repo/ts-utils/helpers";

import dayjs from "@/dayjs-config";
import type {
  DeviceLogType,
  ListDeviceLogsByTimelineQuery,
} from "@/features/device-logs";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const convertToLocalDateTime = (value: Date | string) => {
  return ymdhms(dayjs(value).toDate());
};

export const toLogQuery = (
  searchParams: SearchParamsType,
  gearId?: string,
): {
  gearIds?: string[];
  sort?: ListDeviceLogsByTimelineQuery["sort"];
  type?: DeviceLogType[];
  datetime?: Date;
  limit?: number;
} => {
  const { datetime, type, pageSize, ...rest } = searchParams;
  const { limit } = parsePaginationParams({ pageSize });
  return {
    ...rest,
    gearIds: gearId ? [gearId] : undefined,
    limit,
    datetime: datetime ? new Date(Number(datetime)) : undefined,
    type: type
      ? ((Array.isArray(type) ? type : [type]) as DeviceLogType[])
      : undefined,
  };
};
