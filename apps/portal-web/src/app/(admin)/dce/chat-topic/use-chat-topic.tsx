"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type TunedLLM, type Character } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";
import { DeviceSeries } from "@/features/device-series";
import type { Label } from "@/features/label";
import { Namespace } from "@/features/namespace";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { updateChatTopicAction } from "./action";
import { searchDceChatTopicSchema } from "./schema";
import { ChatTopicWithExpandInfo } from "./types";

import type { SearchDceChatTopicSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tunedLlms?: TunedLLM[];
  chatTopics: ChatTopicWithExpandInfo[];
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
  chatTopics,
  labels = [],
  scopes = [],
  deviceSeries = [],
  characters = [],
}: HookProp) => {
  const searchParams = useSearchParams();

  // 获取当前标签页
  const currentTab = searchParams.get("tab") || "base-info";
  const [chatTopic, setChatTopic] = useState<ChatTopic | undefined>(undefined);
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const [toBeDeleteChatTopic, setToBeDeleteChatTopic] = useState<
    ChatTopic | undefined
  >();

  const toaster = useToast();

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

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDceChatTopicSchemaType>({
    defaultValues: {
      title_like: "",
      tunedLLMId: "",
      labelIds: [],
      searchShelfToScopes: [],
      searchShelfToDeviceSeries: [],
      searchShelfToCharacters: [],
    },
    schema: searchDceChatTopicSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  const handleUpdateChatTopic = async (
    chatTopicId: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      // 处理批量更新
      const updatePayload =
        columnId === "_batch"
          ? (value as Record<string, unknown>)
          : { [columnId]: value };
      const updateDto = {
        ...updatePayload,
        tunedLLMBackupId:
          updatePayload.tunedLLMBackupId === ""
            ? null
            : (updatePayload.tunedLLMBackupId as string | null),
      };
      const response = await updateChatTopicAction(chatTopicId, updateDto);
      if (response.success) {
        toaster.success("聊天主题更新成功");
      } else {
        toaster.error(response.message || "聊天主题更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const showDeleteConfirm = (chatTopic?: ChatTopic) => {
    setToBeDeleteChatTopic(chatTopic);
  };

  return {
    ...searchList,
    total,
    tunedLlmOptions,
    labelOptions,
    chatTopics,
    chatTopic,
    setChatTopic,
    openDrawer,
    setOpenDrawer,
    currentTab,
    handleUpdateChatTopic,
    showDeleteConfirm,
    toBeDeleteChatTopic,
    setToBeDeleteChatTopic,
    // 配置信息相关
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
  };
};

const [useChatTopic, ChatTopicProvider] = createHookedContext(useHook);
export { ChatTopicProvider, useChatTopic };
