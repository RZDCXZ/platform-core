"use client";

import dayjs from "dayjs";
import { set } from "lodash";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { type CreateAccessPolicyDto } from "@/features/access-policy";
import { type Character } from "@/features/character";
import { DeviceSeries } from "@/features/device-series";
import type { Label } from "@/features/label";
import { Namespace } from "@/features/namespace";
import { TunedLLM } from "@/features/tuned-llm";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import {
  createAccessPolicyAction,
  deleteAccessPolicyAction,
  updatePodcastAction,
} from "./action";
import { searchPodcastSchema, type SearchPodcastSchemaType } from "./schema";
import { PodcastWithExpandInfo, ShelfItem } from "./types";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tunedLlms?: TunedLLM[];
  podcasts: PodcastWithExpandInfo[];
  labels?: Label[];
  scopes?: Namespace[];
  deviceSeries?: DeviceSeries[];
  characters?: Character[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  tunedLlms,
  podcasts,
  labels = [],
  scopes = [],
  deviceSeries = [],
  characters = [],
}: HookProp) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentTab = searchParams?.get("tab") || "base-info";

  const toaster = useToast();

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchPodcastSchemaType>({
    defaultValues: {
      title_like: "",
      description_like: "",
      tunedLLMId: "",
      labelIds: [],
      openTime: {
        start: "",
        end: "",
      },
      status: "",
      searchShelfToScopes: [],
      searchShelfToDeviceSeries: [],
      searchShelfToCharacters: [],
    },
    schema: searchPodcastSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  const tunedLlmOptions = useMemo(
    () =>
      tunedLlms?.map((item) => ({
        label: item.name,
        value: item.id,
      })) ?? [],
    [tunedLlms],
  );

  const tunedLlmOptionsForEdit = useMemo(
    () =>
      tunedLlms
        ?.filter((item) => item.canApply)
        .map((item) => ({
          label: item.name,
          value: item.id,
        })) ?? [],
    [tunedLlms],
  );

  const labelOptions = useMemo(
    () =>
      labels.map((item) => ({
        label: item.name,
        value: item.id,
        color: item.color,
      })),
    [labels],
  );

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

  const handleUpdate = async (
    podcastId: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      let updatePayload: Record<string, unknown>;

      if (columnId === "_batch") {
        updatePayload = value as Record<string, unknown>;
      } else {
        // 使用 lodash.set 处理嵌套字段更新
        updatePayload = {};
        set(updatePayload, columnId, value);
      }

      const updateDto = {
        ...updatePayload,
        tunedLLMBackupId:
          updatePayload.tunedLLMBackupId === ""
            ? null
            : (updatePayload.tunedLLMBackupId as string),
      };
      const response = await updatePodcastAction(podcastId, updateDto);
      if (response.success) {
        toaster.success("播客列表更新成功");
      } else {
        toaster.error(response.message || "播客列表更新失败");
        router.refresh();
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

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
    podcast: PodcastWithExpandInfo,
    scopes: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: podcast.shelfToScopes,
      nextValues: scopes,
      createConfig: (scope) => ({
        scopeLevel: "USER_SCOPE",
        scope,
        resourceType: "PODCAST",
        resource: podcast.id,
      }),
    });
  };

  // 上架设备系列
  const handleUpdateShelfToDeviceSeries = async (
    podcast: PodcastWithExpandInfo,
    deviceSeries: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: podcast.shelfToDeviceSeries,
      nextValues: deviceSeries,
      createConfig: (seriesNo) => ({
        scopeLevel: "DEVICE_SERIES_CODE",
        scope: seriesNo,
        resourceType: "PODCAST",
        resource: podcast.id,
      }),
    });
  };

  // 上架角色
  const handleUpdateShelfToCharacters = async (
    podcast: PodcastWithExpandInfo,
    characters: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: podcast.shelfToCharacters,
      nextValues: characters,
      createConfig: (characterId) => ({
        scopeLevel: "CHARACTER",
        scope: characterId,
        resourceType: "PODCAST",
        resource: podcast.id,
      }),
    });
  };

  const columnHandlers: Record<
    string,
    (podcast: PodcastWithExpandInfo, value: string[]) => Promise<void>
  > = {
    shelfToScopes: handleUpdateShelfToScopes,
    shelfToDeviceSeries: handleUpdateShelfToDeviceSeries,
    shelfToCharacters: handleUpdateShelfToCharacters,
  };

  const handleUpdatePodcastWithAccessPolicy = async (
    podcastId: string,
    columnId: string,
    value: unknown,
  ) => {
    const podcastToUpdate = podcasts.find(
      (podcast) => podcast.id === podcastId,
    );
    if (!podcastToUpdate) return;

    const handler = columnHandlers[columnId];
    if (!handler) return;

    try {
      await handler(podcastToUpdate, value as string[]);
      toaster.success("播客列表更新成功");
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
    podcasts,
    tunedLlmOptions,
    tunedLlmOptionsForEdit,
    labelOptions,
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
    currentTab,
    handleUpdate,
    handleUpdatePodcastWithAccessPolicy,
  };
};

const [usePodcast, PodcastProvider] = createHookedContext(useHook);
export { PodcastProvider, usePodcast };
