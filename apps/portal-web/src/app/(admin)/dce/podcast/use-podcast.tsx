"use client";

import { set } from "lodash";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type TunedLLM } from "@/features/character";
import type { Label } from "@/features/label";
import type { PodcastWithAccessPolicy } from "@/features/podcast";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { updatePodcastAction } from "./action";
import { searchPodcastSchema, type SearchPodcastSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tunedLlms?: TunedLLM[];
  podcasts: PodcastWithAccessPolicy[];
  labels?: Label[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  tunedLlms,
  podcasts,
  labels = [],
}: HookProp) => {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "base-info";
  const [deletingPodcast, setDeletingPodcast] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfPodcast, setShelfPodcast] = useState<
    PodcastWithAccessPolicy | undefined
  >(undefined);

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

  const handleShowShelfDrawer = (
    show: boolean,
    podcast?: PodcastWithAccessPolicy,
  ) => {
    setShowShelfDrawer(show);
    if (show && podcast) {
      setShelfPodcast(podcast);
    } else {
      setShelfPodcast(undefined);
    }
  };

  return {
    ...searchList,
    total,
    podcasts,
    tunedLlmOptions,
    labelOptions,
    currentTab,
    handleUpdate,
    handleDeletePodcast,
    handleShowShelfDrawer,
    deletingPodcast,
    setDeletingPodcast,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfPodcast,
  };
};

const [usePodcast, PodcastProvider] = createHookedContext(useHook);
export { PodcastProvider, usePodcast };
