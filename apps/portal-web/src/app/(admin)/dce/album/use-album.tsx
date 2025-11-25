"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { Character } from "@/features/character";
import { DeviceSeries } from "@/features/device-series";
import { Namespace } from "@/features/namespace";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchAlbumSchema, type SearchAlbumSchemaType } from "./schema";
import { AlbumWithExpandInfo } from "./types";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  albums: AlbumWithExpandInfo[];
  scopes?: Namespace[];
  deviceSeries?: DeviceSeries[];
  characters?: Character[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  albums,
  scopes = [],
  deviceSeries = [],
  characters = [],
}: HookProp) => {
  const searchParams = useSearchParams();
  const currentTab = searchParams?.get("tab") || "base-info";

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchAlbumSchemaType>({
    defaultValues: {
      title_like: "",
    },
    schema: searchAlbumSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  const scopesOptions = useMemo(
    () =>
      scopes.map((item) => ({
        label: item.name,
        value: item.key,
      })),
    [scopes],
  );

  const deviceSeriesOptions = useMemo(
    () =>
      deviceSeries.map((item) => ({
        label: item.seriesName,
        value: String(item.seriesNo),
      })),
    [deviceSeries],
  );

  const characterOptions = useMemo(
    () =>
      characters.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [characters],
  );

  return {
    ...searchList,
    total,
    albums,
    currentTab,
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
  };
};

const [useAlbum, AlbumProvider] = createHookedContext(useHook);
export { AlbumProvider, useAlbum };

