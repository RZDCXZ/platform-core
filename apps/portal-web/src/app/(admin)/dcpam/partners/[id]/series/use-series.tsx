"use client";

import { useState } from "react";

import type {
  DeviceSeries,
  DeviceSeriesWithResourcePolicy,
} from "@/features/device-series";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchSeriesSchema, type SearchSeriesSchemaType } from "./schema";

interface HookProp {
  deviceSeries: DeviceSeriesWithResourcePolicy[];
  scope: string;
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  deviceSeries,
  scope,
  partnerId,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const [deviceSeriesDetail, setDeviceSeriesDetail] =
    useState<DeviceSeries | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  const searchList = useSearchList<SearchSeriesSchemaType>({
    defaultValues: {
      seriesName: "",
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
    scope,
    partnerId,
    deviceSeries,
    total,
    showDeviceSeriesDetail,
    hideDeviceSeriesDetail,
    showDetailDialog,
    deviceSeriesDetail,
  };
};

const [useSeries, SeriesProvider] = createHookedContext(useHook);
export { SeriesProvider, useSeries };
