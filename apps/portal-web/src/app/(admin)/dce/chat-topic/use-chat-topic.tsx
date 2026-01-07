"use client";

import dayjs from "dayjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type CreateAccessPolicyDto } from "@/features/access-policy";
import { type Character } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";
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
  updateChatTopicAction,
} from "./action";
import { searchDceChatTopicSchema } from "./schema";
import { ChatTopicWithExpandInfo, ShelfItem } from "./types";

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
  const router = useRouter();

  // 获取当前标签页
  const currentTab = searchParams?.get("tab") || "base-info";
  const [chatTopic, setChatTopic] = useState<ChatTopic | undefined>(undefined);
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);

  const toaster = useToast();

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
    chatTopic: ChatTopicWithExpandInfo,
    scopes: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: chatTopic.shelfToScopes,
      nextValues: scopes,
      createConfig: (scope) => ({
        scopeLevel: "USER_SCOPE",
        scope,
        resourceType: "CHAT_TOPIC",
        resource: chatTopic.id,
      }),
    });
  };

  // 上架设备系列
  const handleUpdateShelfToDeviceSeries = async (
    chatTopic: ChatTopicWithExpandInfo,
    deviceSeries: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: chatTopic.shelfToDeviceSeries,
      nextValues: deviceSeries,
      createConfig: (seriesNo) => ({
        scopeLevel: "DEVICE_SERIES_CODE",
        scope: seriesNo,
        resourceType: "CHAT_TOPIC",
        resource: chatTopic.id,
      }),
    });
  };
  // 上架角色
  const handleUpdateShelfToCharacters = async (
    chatTopic: ChatTopicWithExpandInfo,
    characters: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: chatTopic.shelfToCharacters,
      nextValues: characters,
      createConfig: (characterId) => ({
        scopeLevel: "CHARACTER",
        scope: characterId,
        resourceType: "CHAT_TOPIC",
        resource: chatTopic.id,
      }),
    });
  };

  const columnHandlers: Record<
    string,
    (chatTopic: ChatTopicWithExpandInfo, value: string[]) => Promise<void>
  > = {
    shelfToScopes: handleUpdateShelfToScopes,
    shelfToDeviceSeries: handleUpdateShelfToDeviceSeries,
    shelfToCharacters: handleUpdateShelfToCharacters,
  };

  const handleUpdateChatTopicWithAccessPolicy = async (
    chatTopicId: string,
    columnId: string,
    value: unknown,
  ) => {
    const chatTopicToUpdate = chatTopics.find(
      (chatTopic) => chatTopic.id === chatTopicId,
    );
    if (!chatTopicToUpdate) return;

    const handler = columnHandlers[columnId];
    if (!handler) return;

    try {
      await handler(chatTopicToUpdate, value as string[]);
      toaster.success("聊天主题更新成功");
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
    tunedLlmOptions,
    tunedLlmOptionsForEdit,
    labelOptions,
    chatTopics,
    chatTopic,
    setChatTopic,
    openDrawer,
    setOpenDrawer,
    currentTab,
    handleUpdateChatTopic,
    // 配置信息相关
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
    handleUpdateChatTopicWithAccessPolicy,
  };
};

const [useChatTopic, ChatTopicProvider] = createHookedContext(useHook);
export { ChatTopicProvider, useChatTopic };
