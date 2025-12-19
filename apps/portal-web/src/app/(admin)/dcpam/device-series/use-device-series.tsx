"use client";

import { DeviceSeries } from "@/features/device-series";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchDeviceSeriesSchema,
  SearchDeviceSeriesSchemaType,
} from "./schema";

interface HookProp {
  deviceSeries: DeviceSeries[];
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
}

const useHook = ({
  deviceSeries,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList<SearchDeviceSeriesSchemaType>({
    defaultValues: {
      seriesName_like: "",
      seriesNo: "",
      bu: "",
      id: "",
    },
    schema: searchDeviceSeriesSchema,
    pageIndex,
    pageSize,
    sorting,
  });

  return {
    ...searchList,
    deviceSeries,
    pageSize,
    pageIndex,
    sorting,
    total,
  };
};

const [useDeviceSeries, DeviceSeriesProvider] = createHookedContext(useHook);
export { DeviceSeriesProvider, useDeviceSeries };
