"use client";

import dayjs from "dayjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type CreateAccessPolicyDto } from "@/features/access-policy";
import { type Character } from "@/features/character";
import { ChatTopic } from "@/features/chat-topics";
import { DeviceSeries } from "@/features/device-series";
import type { Label } from "@/features/label";
import { Namespace } from "@/features/namespace";
import { Tag } from "@/features/tag";
import { TunedLLM } from "@/features/tuned-llm";
import type { Voice } from "@/features/voice";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";

import {
  createAccessPolicyAction,
  deleteAccessPolicyAction,
  updateCharacterAction,
} from "./action";
import { searchDceCharacterSchema } from "./schema";
import { CharacterWithExpandInfo, ShelfItem } from "./types";

import type { SearchDceCharacterSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  voices?: Voice[];
  chatTopics?: ChatTopic[];
  deviceSeries?: DeviceSeries[];
  scopes?: Namespace[];
  tags?: Tag[];
  labels?: Label[];
  tunedLlms?: TunedLLM[];
  characters: CharacterWithExpandInfo[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  voices = [],
  chatTopics = [],
  deviceSeries = [],
  scopes = [],
  tags = [],
  labels = [],
  tunedLlms = [],
  characters,
}: HookProp) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  // 获取当前标签页
  const currentTab = searchParams?.get("tab") || "base-info";
  const [character, setCharacter] = useState<Character | undefined>(undefined);
  const [openDrawer, setOpenDrawer] = useState<string | false>(false);
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfCharacter, setShelfCharacter] = useState<Character | undefined>();
  const [debugCharacterId, setDebugCharacterId] = useState<string | null>(null);
  const [showDebugDialog, setShowDebugDialog] = useState<boolean>(false);

  const toaster = useToast();

  const voiceOptions = useMemo(
    () =>
      voices.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [voices],
  );

  const scopesOptions = useMemo(
    () =>
      scopes.map((item) => ({
        label: item.name,
        value: item.key,
      })),
    [scopes],
  );

  const chatTopicOptions = useMemo(
    () =>
      chatTopics.map((item) => ({
        label: item.title,
        value: item.id,
      })),
    [chatTopics],
  );

  const deviceSeriesOptions = useMemo(
    () =>
      deviceSeries.map((item) => ({
        label: item.seriesName,
        value: String(item.seriesNo),
      })),
    [deviceSeries],
  );

  const tagOptions = useMemo(
    () =>
      tags.map((item) => ({
        label: item.name,
        value: item.id,
        color: item.color,
      })),
    [tags],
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

  const tunedLlmOptions = useMemo(
    () =>
      tunedLlms.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [tunedLlms],
  );

  const tunedLlmOptionsForEdit = useMemo(
    () =>
      tunedLlms
        .filter((item) => item.canApply)
        .map((item) => ({
          label: item.name,
          value: item.id,
        })),
    [tunedLlms],
  );

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDceCharacterSchemaType>({
    defaultValues: {
      voiceId: "",
      tunedLLMId: "",
      gender: "",
      tagIds: [],
      labelIds: [],
      name_like: "",
      searchShelfToScopes: [],
      searchShelfToDeviceSeries: [],
      searchShelfByVoices: [],
      searchShelfByChatTopics: [],
    },
    schema: searchDceCharacterSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  const handleUpdateCharacter = async (
    characterId: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      // 处理批量更新
      const updatePayload =
        columnId === "_batch"
          ? (value as Record<string, unknown>)
          : (columnId === "tunedLLMBackupId" || columnId === "voiceBackupId") &&
              value === ""
            ? { [columnId]: null }
            : { [columnId]: value };
      const response = await callActionWithIntercept(
        () => updateCharacterAction(characterId, updatePayload),
        { toast: toaster },
      );

      if (!response) return;

      if (response.success) {
        toaster.success("角色列表更新成功");
      } else {
        toaster.error(response.message || "角色列表更新失败");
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
          callActionWithIntercept(
            () =>
              createAccessPolicyAction({
                ...createConfig(value, i),
                displayOrder: baseOrder + i / 1000,
              }),
            { toast: toaster },
          ),
        ),
      );
      // 检查是否有权限错误或404错误（返回null）或其他失败
      const hasIntercepted = createResults.some((result) => result === null);
      if (hasIntercepted) {
        throw new Error("INTERCEPTED"); // 被拦截，抛出特殊错误
      }
      const failedResult = createResults.find(
        (result) => result && !result.success,
      );
      if (failedResult) {
        throw new Error(failedResult.message);
      }
    }

    // 移除
    if (removed.length > 0) {
      const deleteResults = await Promise.all(
        removed.map((shelfItem) =>
          callActionWithIntercept(
            () => deleteAccessPolicyAction(shelfItem.accessPolicyId),
            { toast: toaster },
          ),
        ),
      );
      // 检查是否有权限错误或404错误（返回null）或其他失败
      const hasIntercepted = deleteResults.some((result) => result === null);
      if (hasIntercepted) {
        throw new Error("INTERCEPTED"); // 被拦截，抛出特殊错误
      }
      const failedResult = deleteResults.find(
        (result) => result && !result.success,
      );
      if (failedResult) {
        throw new Error(failedResult.message);
      }
    }
  };

  // 上架设备系列
  const handleUpdateShelfToDeviceSeries = async (
    character: CharacterWithExpandInfo,
    deviceSeries: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: character.shelfToDeviceSeries,
      nextValues: deviceSeries,
      createConfig: (seriesNo) => ({
        scopeLevel: "DEVICE_SERIES_CODE",
        scope: seriesNo,
        resourceType: "CHARACTER",
        resource: character.id,
      }),
    });
  };

  // 上架 APP
  const handleUpdateShelfToScope = async (
    character: CharacterWithExpandInfo,
    scopes: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: character.shelfToScopes,
      nextValues: scopes,
      createConfig: (scope) => ({
        scopeLevel: "USER_SCOPE",
        scope,
        resourceType: "CHARACTER",
        resource: character.id,
      }),
    });
  };

  // 已配置声音
  const handleUpdateShelfByVoices = async (
    character: CharacterWithExpandInfo,
    voices: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: character.shelfByVoices,
      nextValues: voices,
      createConfig: (voice) => ({
        scopeLevel: "CHARACTER",
        scope: character.id,
        resourceType: "VOICE",
        resource: voice,
      }),
    });
  };

  // 已配置聊天主题
  const handleUpdateShelfByChatTopics = async (
    character: CharacterWithExpandInfo,
    chatTopics: string[],
  ) => {
    await updateAccessPolicies({
      currentItems: character.shelfByChatTopics,
      nextValues: chatTopics,
      createConfig: (chatTopic) => ({
        scopeLevel: "CHARACTER",
        scope: character.id,
        resourceType: "CHAT_TOPIC",
        resource: chatTopic,
      }),
    });
  };

  const columnHandlers: Record<
    string,
    (character: CharacterWithExpandInfo, value: string[]) => Promise<void>
  > = {
    shelfToDeviceSeries: handleUpdateShelfToDeviceSeries,
    shelfByChatTopics: handleUpdateShelfByChatTopics,
    shelfByVoices: handleUpdateShelfByVoices,
    shelfToScopes: handleUpdateShelfToScope,
  };

  const handleUpdateCharacterWithAccessPolicy = async (
    characterId: string,
    columnId: string,
    value: unknown,
  ) => {
    const characterToUpdate = characters.find(
      (char) => char.id === characterId,
    );
    if (!characterToUpdate) return;

    const handler = columnHandlers[columnId];
    if (!handler) return;

    try {
      await handler(characterToUpdate, value as string[]);
      toaster.success("角色列表更新成功");
    } catch (error) {
      console.error(error);
      // 如果是被拦截的错误，不显示额外的toast（已经在拦截时显示过了）
      if (error instanceof Error && error.message === "INTERCEPTED") {
        return;
      }
      const errorMessage =
        error instanceof Error ? error.message : "更新失败，请重试";
      router.refresh();
      toaster.error(errorMessage);
    }
  };

  const handleShowShelfDrawer = (open: boolean, character?: Character) => {
    setShelfCharacter(character);
    setShowShelfDrawer(open);
  };

  return {
    ...searchList,
    total,
    voiceOptions,
    chatTopicOptions,
    scopesOptions,
    deviceSeriesOptions,
    tagOptions,
    labelOptions,
    tunedLlmOptions,
    tunedLlmOptionsForEdit,
    characters,
    character,
    setCharacter,
    openDrawer,
    setOpenDrawer,
    currentTab,
    handleUpdateCharacter,
    handleShowShelfDrawer,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfCharacter,
    handleUpdateCharacterWithAccessPolicy,
    showDebugDialog,
    debugCharacterId,
    setDebugCharacterId,
    setShowDebugDialog,
  };
};

const [useCharacter, CharacterProvider] = createHookedContext(useHook);
export { CharacterProvider, useCharacter };
