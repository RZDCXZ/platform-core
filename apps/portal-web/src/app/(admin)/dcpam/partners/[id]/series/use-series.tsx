"use client";

import { useState } from "react";

import { ShelfStatus } from "@/features/common/shelf";
import type { DeviceSeries, DeviceSeriesWithResourcePolicy } from "@/features/device-series";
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
  const [showShelfDialog, setShowShelfDialog] = useState(false);
  const [shelfDeviceSeries, setShelfDeviceSeries] =
    useState<DeviceSeriesWithResourcePolicy>();
  const [operationType, setOperationType] = useState<ShelfStatus>();

  const [showBatchShelfDialog, setShowBatchShelfDialog] = useState(false);
  const [deviceSeriesDetail, setDeviceSeriesDetail] =
    useState<DeviceSeries | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  const showResourcePolicyOperation = (
    deviceSeries?: DeviceSeriesWithResourcePolicy,
  ) => {
    if (deviceSeries) {
      setShelfDeviceSeries(deviceSeries);
      const type = deviceSeries.resourcePolicy
        ? ShelfStatus.UNLIST
        : ShelfStatus.LIST;
      setOperationType(type);
      setShowShelfDialog(true);
    } else {
      setShowShelfDialog(false);
      setShelfDeviceSeries(undefined);
      setOperationType(undefined);
    }
  };

  const showAllResourcePolicyOperation = (operation: ShelfStatus) => {
    setOperationType(operation);
    setShowBatchShelfDialog(true);
  };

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

  const closeBatchOperation = () => {
    setShowBatchShelfDialog(false);
    setOperationType(undefined);
  };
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
    showResourcePolicyOperation,
    showAllResourcePolicyOperation,
    closeBatchOperation,
    operationType,
    setOperationType,
    showShelfDialog,
    setShowShelfDialog,
    shelfDeviceSeries,
    setShelfDeviceSeries,
    showBatchShelfDialog,
    setShowBatchShelfDialog,
    showDeviceSeriesDetail,
    hideDeviceSeriesDetail,
    showDetailDialog,
    deviceSeriesDetail
  };
};

const [useSeries, SeriesProvider] = createHookedContext(useHook);
export { SeriesProvider, useSeries };
