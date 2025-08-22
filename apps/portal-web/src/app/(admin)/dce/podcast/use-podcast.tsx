"use client";

import { useMemo } from "react";

import { type TunedLLM } from "@/features/character";
import type { PodcastWithAccessPolicy } from "@/features/podcast";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchPodcastSchema, type SearchPodcastSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tunedLlms?: TunedLLM[];
  podcasts: PodcastWithAccessPolicy[];
  currentTab: string;
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  tunedLlms,
  podcasts,
  currentTab,
}: HookProp) => {
  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchPodcastSchemaType>({
    defaultValues: {
      title_like: "",
      description_like: "",
      tunedLLMId: "",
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

  return {
    ...searchList,
    total,
    podcasts,
    tunedLlmOptions,
    currentTab,
  };
};

const [usePodcast, PodcastProvider] = createHookedContext(useHook);
export { PodcastProvider, usePodcast };
