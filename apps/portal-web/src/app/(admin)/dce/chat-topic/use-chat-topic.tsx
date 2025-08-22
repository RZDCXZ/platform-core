"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type TunedLLM } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchDceChatTopicSchema } from "./schema";

import type { SearchDceChatTopicSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tunedLlms?: TunedLLM[];
  chatTopics: ChatTopic[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  tunedLlms,
  chatTopics,
}: HookProp) => {
  const searchParams = useSearchParams();

  // 获取当前标签页
  const currentTab = searchParams.get("tab") || undefined;
  const [chatTopic, setChatTopic] = useState<ChatTopic | undefined>(undefined);
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);

  const tunedLlmOptions = useMemo(
    () =>
      tunedLlms?.map((item) => ({
        label: item.name,
        value: item.id,
      })) ?? [],
    [tunedLlms],
  );

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDceChatTopicSchemaType>({
    defaultValues: {
      title_like: "",
      tunedLLMId: "",
    },
    schema: searchDceChatTopicSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  return {
    ...searchList,
    total,
    tunedLlmOptions,
    chatTopics,
    chatTopic,
    setChatTopic,
    openDrawer,
    setOpenDrawer,
  };
};

const [useChatTopic, ChatTopicProvider] = createHookedContext(useHook);
export { ChatTopicProvider, useChatTopic };
