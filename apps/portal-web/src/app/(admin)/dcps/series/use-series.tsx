"use client";

import { useState } from "react";

import { DeviceSeries } from "@/features/device-series";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list.tsx";

import { searchSeriesSchema } from "./schema";

interface HookProp {
  series: DeviceSeries[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({ series, pageSize, pageIndex, sorting, total }: HookProp) => {
  const [deviceSeriesDetail, setDeviceSeriesDetail] =
    useState<DeviceSeries | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const searchList = useSearchList({
    defaultValues: {
      seriesName: "",
      id: "",
      seriesNo: "",
    },
    schema: searchSeriesSchema,
    pageSize,
    pageIndex,
    sorting,
  });
  const showDeviceSeriesDetail = (deviceSeries: DeviceSeries) => {
    setDeviceSeriesDetail(deviceSeries);
    setShowDetailDialog(true);
  };
  const hideDeviceSeriesDetail = () => {
    setDeviceSeriesDetail(null);
    setShowDetailDialog(false);
  };
  return {
    ...searchList,
    series,
    total,
    pageIndex,
    pageSize,
    sorting,
    showDeviceSeriesDetail,
    hideDeviceSeriesDetail,
    showDetailDialog,
    deviceSeriesDetail,
  };
};

const [useSeries, SeriesProvider] = createHookedContext(useHook);
export { useSeries, SeriesProvider };
