"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { useRouter, useSearchParams } from "next/navigation";
import { parse } from "qs";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import {
  PAGE_SIZE,
  SORTING_ASC,
  SORTING_DESC,
} from "@/app/(admin)/sn-lookup/constants";
import type { SortingState } from "@/components/data-table";
import dayjs from "@/dayjs-config";
import type { DeviceLog, DeviceLogType } from "@/features/device-logs";
import {
  generateQueryString,
  sortingStateToString,
  stringToSortingState,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";

import type { Dayjs } from "@repo/ts-utils/dayjs";

export type DeviceLogWithContent = DeviceLog & {
  content: string;
};

interface HookProp {
  gearId?: string;
  adminWebEndpoint: string;
  logsWithContent: DeviceLogWithContent[];
  localDateTime?: string;
}

function generateLogQueryString(
  pageSize: number,
  sorting: SortingState,
  datatime?: Dayjs,
  type?: DeviceLogType[],
) {
  const queryString = generateQueryString({
    pageSize,
    sort: sortingStateToString(sorting),
    datetime: datatime ? datatime.valueOf() : undefined,
    type,
  });
  return queryString;
}

const useHook = ({
  gearId,
  adminWebEndpoint,
  logsWithContent,
  localDateTime,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sorting, setSorting] = useState<SortingState>(SORTING_DESC);
  const [selectedTypes, setSelectedTypes] = useState<DeviceLogType[]>([]);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [datetimeStack, setDatetimeStack] = useState<Dayjs[]>([]);
  const [timeParams, setTimeParams] = useState<Record<string, string>>({});
  const [hasNextPage, setHasNextPage] = useState(false);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const { control } = useForm({
    defaultValues: {
      type: [],
    },
  });

  const logs = useMemo(
    () =>
      logsWithContent.length > pageSize
        ? logsWithContent.slice(0, -1)
        : logsWithContent,
    [logsWithContent, pageSize],
  );

  useEffect(() => {
    setHasNextPage(logsWithContent.length > pageSize);
    localDateTime && setCurrentTime(dayjs(localDateTime).toDate());

    let timeQuery = {};
    if (localDateTime) {
      const isDesc = sorting[0]?.desc ?? true;
      timeQuery = isDesc
        ? { createAt_lt: dayjs(localDateTime).toDate() }
        : { createAt_gt: dayjs(localDateTime).toDate() };
      setTimeParams(timeQuery);
    }
  }, [localDateTime, logsWithContent, pageSize, sorting]);

  useEffect(() => {
    const {
      sort,
      type,
      pageSize: size,
    } = parse(searchParams.toString(), {
      ignoreQueryPrefix: true,
    });

    sort && setSorting(stringToSortingState(sort as string));
    type &&
      setSelectedTypes(
        (lodash.isArray(type) ? type : [type]) as DeviceLogType[],
      );
    size && setPageSize(Number(size));
  }, [searchParams]);

  const resetPagination = () => {
    setDatetimeStack([]);
    setHasNextPage(false);
  };

  // 排序改变回调
  const onSortingChange = (newSorting: SortingState) => {
    const finalSorting = newSorting.length === 0 ? SORTING_ASC : newSorting;
    setSorting(finalSorting);
    resetPagination();
    const queryString = generateLogQueryString(
      pageSize,
      finalSorting,
      undefined,
      selectedTypes,
    );
    router.push(`?${queryString}`);
  };

  // 类型改变回调
  const onTypeChange = (values: DeviceLogType | DeviceLogType[]) => {
    const newValues = Array.isArray(values) ? values : [values];
    setSelectedTypes(newValues);
    resetPagination();

    const queryString = generateLogQueryString(
      pageSize,
      sorting,
      undefined,
      newValues,
    );
    router.push(`?${queryString}`);
  };

  const onTimeChange = (value: Date | null) => {
    const datetime = value ? dayjs(value) : undefined;
    resetPagination();

    const queryString = generateLogQueryString(
      pageSize,
      sorting,
      datetime,
      selectedTypes,
    );
    router.push(`?${queryString}`);
  };

  // 点击下一页回调
  const onNextPage = () => {
    if (!hasNextPage || !currentTime) return;

    const firstItem = logs[0];
    if (!firstItem.createAt) return;

    const firstItemDate = dayjs(firstItem.createAt);

    setDatetimeStack((prev) => [...prev, firstItemDate]);
    const lastItem = logs[logs.length - 1];
    if (!lastItem.createAt) return;

    const lastItemDate = dayjs(lastItem.createAt);
    const queryString = generateLogQueryString(
      pageSize,
      sorting,
      lastItemDate,
      selectedTypes,
    );
    router.push(`?${queryString}`);
  };

  // 点击上一页回调
  const onPrevPage = () => {
    if (datetimeStack.length === 0) return;

    const prevDatetime = datetimeStack[datetimeStack.length - 1];
    const datetime = sorting[0].desc
      ? prevDatetime.add(1, "millisecond")
      : prevDatetime.subtract(1, "millisecond");

    setDatetimeStack((prev) => prev.slice(0, -1));

    const queryString = generateLogQueryString(
      pageSize,
      sorting,
      datetime,
      selectedTypes,
    );
    router.push(`?${queryString}`);
  };

  const generateLogUrl = () => {
    const baseUrl = `${lodash.trim(adminWebEndpoint, "/")}/pal/logs/device-log-timeline`;
    const params: Record<string, string | string[]> = {};

    // 添加排序参数
    const sortParam = sortingStateToString(sorting);
    if (sortParam) {
      params._sort = sortParam;
    }

    // 添加设备ID参数
    if (gearId) {
      params.gearIds = gearId;
    }

    // 添加类型参数
    if (selectedTypes.length > 0) {
      params.types = selectedTypes;
    }

    return `${baseUrl}?${generateQueryString({
      ...params,
      ...timeParams,
    })}`;
  };

  // 为接下来配置 pageSize 做准备
  const handlePageChange = (_: number, size: number) => {
    setPageSize(size);
    resetPagination();
    const queryString = generateLogQueryString(
      pageSize,
      sorting,
      dayjs(currentTime),
      selectedTypes,
    );
    router.push(`?${queryString}`);
  };

  return {
    logs,
    gearId,
    sorting,
    onSortingChange,
    selectedTypes,
    onTypeChange,
    currentTime,
    onTimeChange,
    hasNextPage,
    canPrevPage: datetimeStack.length > 0,
    onNextPage,
    onPrevPage,
    generateLogUrl,
    control,
    handlePageChange,
  };
};

const [useLog, LogProvider] = createHookedContext(useHook);
export { LogProvider, useLog };
