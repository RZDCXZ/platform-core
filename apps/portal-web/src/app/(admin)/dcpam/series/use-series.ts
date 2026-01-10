"use client";

import { useMemo } from "react";

import { Firmware } from "@/features/firmware";
import { Series } from "@/features/series";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchSeriesSchema, SearchSeriesSchemaType } from "./schema";

interface HookProps {
  series: Series[];
  firmwares: Firmware[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  series,
  firmwares,
  total,
  pageIndex,
  pageSize,
  sorting,
}: HookProps) => {
  const searchList = useSearchList<SearchSeriesSchemaType>({
    defaultValues: {
      seriesCode: "",
      depot: "",
    },
    schema: searchSeriesSchema,
    pageSize,
    pageIndex,
    sorting,
  });
  // 固件仓库
  const firmwareDepotOptions = useMemo(() => {
    const uniqueDepots = Array.from(
      new Set(firmwares.map((fw) => fw.depot).filter(Boolean)),
    );
    return uniqueDepots.map((depot) => ({
      label: depot,
      value: depot,
    }));
  }, [firmwares]);

  // 根据固件仓库获取版本选项
  const firmwareVersionOptions = useMemo(() => {
    return (depot: string) => {
      const filteredFirmwares = firmwares.filter((fw) => fw.depot === depot);
      return filteredFirmwares.map((fw) => ({
        label: fw.version,
        value: fw.id,
      }));
    };
  }, [firmwares]);

  return {
    ...searchList,
    series,
    total,
    pageIndex,
    pageSize,
    sorting,
    firmwareDepotOptions,
    firmwareVersionOptions,
  };
};

const [useSeries, SeriesProvider] = createHookedContext(useHook);
export { SeriesProvider, useSeries };
