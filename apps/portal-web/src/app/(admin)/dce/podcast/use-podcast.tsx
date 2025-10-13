"use client";

import { set } from "lodash";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type Character, type TunedLLM } from "@/features/character";
import { DeviceSeries } from "@/features/device-series";
import type { Label } from "@/features/label";
import { Namespace } from "@/features/namespace";
import type { PodcastWithAccessPolicy } from "@/features/podcast";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { updatePodcastAction } from "./action";
import { searchPodcastSchema, type SearchPodcastSchemaType } from "./schema";
import { PodcastWithExpandInfo } from "./types";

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
  const currentTab = searchParams.get("tab") || "base-info";
  const [deletingPodcast, setDeletingPodcast] = useState<{
    id: string;
    title: string;
  } | null>(null);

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
        tunedLLMIdBackupId:
          updatePayload.tunedLLMIdBackupId === ""
            ? null
            : (updatePayload.tunedLLMIdBackupId as string),
      };
      const response = await updatePodcastAction(podcastId, updateDto);
      if (response.success) {
        toaster.success("播客列表更新成功");
      } else {
        toaster.error(response.message || "播客列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const handleDeletePodcast = (podcast: PodcastWithAccessPolicy) => {
    setDeletingPodcast({ id: podcast.id, title: podcast.title });
  };

  return {
    ...searchList,
    total,
    podcasts,
    tunedLlmOptions,
    labelOptions,
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
    currentTab,
    handleUpdate,
    handleDeletePodcast,
    deletingPodcast,
    setDeletingPodcast,
  };
};

const [usePodcast, PodcastProvider] = createHookedContext(useHook);
export { PodcastProvider, usePodcast };
