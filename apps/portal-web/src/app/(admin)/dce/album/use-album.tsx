"use client";

import dayjs from "dayjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { type CreateAccessPolicyDto } from "@/features/access-policy";
import { Character } from "@/features/character";
import { DeviceSeries } from "@/features/device-series";
import { Namespace } from "@/features/namespace";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import {
  createAccessPolicyAction,
  deleteAccessPolicyAction,
} from "./action";
import { searchAlbumSchema, type SearchAlbumSchemaType } from "./schema";
import { AlbumWithExpandInfo, ShelfItem } from "./types";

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
  const router = useRouter();

  const toaster = useToast();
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

  /**
   * 通用的更新访问策略函数
   */
  const updateAccessPolicies = async ({
    currentItems,
    nextValues,
    createConfig,
  }: {
    currentItems: ShelfItem[];
    nextValues: string[];
    createConfig: (
      value: string,
      index: number,
    ) => Omit<CreateAccessPolicyDto, "displayOrder">;
  }) => {
    const currentValues = new Set(currentItems.map((s) => s.value));
    const next = new Set(nextValues);

    const added = nextValues.filter((v) => !currentValues.has(v));
    const removed = currentItems.filter((s) => !next.has(s.value));

    const baseOrder = dayjs().unix();

    // 新增
    if (added.length > 0) {
      const createResults = await Promise.all(
        added.map((value, i) =>
          createAccessPolicyAction({
            ...createConfig(value, i),
            displayOrder: baseOrder + i / 1000,
          }),
        ),
      );
      // 检查是否有权限错误
      const failedResult = createResults.find((result) => !result.success);
      if (failedResult) {
        throw new Error(failedResult.message);
      }
    }

    // 移除
    if (removed.length > 0) {
      const deleteResults = await Promise.all(
        removed.map((shelfItem) =>
          deleteAccessPolicyAction(shelfItem.accessPolicyId),
        ),
      );
      // 检查是否有权限错误
      const failedResult = deleteResults.find((result) => !result.success);
      if (failedResult) {
        throw new Error(failedResult.message);
      }
    }
  };

  // 上架 APP
  const handleUpdateShelfToScopes = async (
    album: AlbumWithExpandInfo,
    scopes: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: album.shelfToScopes,
      nextValues: scopes,
      createConfig: (scope) => ({
        scopeLevel: "USER_SCOPE",
        scope,
        resourceType: "ALBUM",
        resource: album.id,
      }),
    });
  };

  // 上架设备系列
  const handleUpdateShelfToDeviceSeries = async (
    album: AlbumWithExpandInfo,
    deviceSeries: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: album.shelfToDeviceSeries,
      nextValues: deviceSeries,
      createConfig: (seriesNo) => ({
        scopeLevel: "DEVICE_SERIES_CODE",
        scope: seriesNo,
        resourceType: "ALBUM",
        resource: album.id,
      }),
    });
  };

  // 上架角色
  const handleUpdateShelfToCharacters = async (
    album: AlbumWithExpandInfo,
    characters: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: album.shelfToCharacters,
      nextValues: characters,
      createConfig: (characterId) => ({
        scopeLevel: "CHARACTER",
        scope: characterId,
        resourceType: "ALBUM",
        resource: album.id,
      }),
    });
  };

  const columnHandlers: Record<
    string,
    (album: AlbumWithExpandInfo, value: string[]) => Promise<void>
  > = {
    shelfToScopes: handleUpdateShelfToScopes,
    shelfToDeviceSeries: handleUpdateShelfToDeviceSeries,
    shelfToCharacters: handleUpdateShelfToCharacters,
  };

  const handleUpdateAlbumWithAccessPolicy = async (
    albumId: string,
    columnId: string,
    value: unknown,
  ) => {
    const albumToUpdate = albums.find((album) => album.id === albumId);
    if (!albumToUpdate) return;

    const handler = columnHandlers[columnId];
    if (!handler) return;

    try {
      await handler(albumToUpdate, value as string[]);
      toaster.success("专辑更新成功");
    } catch (error) {
      console.error(error);
      const errorMessage =
        error instanceof Error ? error.message : "更新失败，请重试";
      router.refresh();
      toaster.error(errorMessage);
    }
  };

  return {
    ...searchList,
    total,
    albums,
    currentTab,
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
    handleUpdateAlbumWithAccessPolicy,
  };
};

const [useAlbum, AlbumProvider] = createHookedContext(useHook);
export { AlbumProvider, useAlbum };
