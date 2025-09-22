"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type TunedLLM } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";
import type { Label } from "@/features/label";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { updateChatTopicAction } from "./action";
import { searchDceChatTopicSchema } from "./schema";

import type { SearchDceChatTopicSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tunedLlms?: TunedLLM[];
  chatTopics: ChatTopic[];
  labels?: Label[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  tunedLlms,
  chatTopics,
  labels = [],
}: HookProp) => {
  const searchParams = useSearchParams();

  // 获取当前标签页
  const currentTab = searchParams.get("tab") || "base-info";
  const [chatTopic, setChatTopic] = useState<ChatTopic | undefined>(undefined);
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const [toBeDeleteChatTopic, setToBeDeleteChatTopic] = useState<
    ChatTopic | undefined
  >();
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfChatTopic, setShelfChatTopic] = useState<ChatTopic | undefined>();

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

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDceChatTopicSchemaType>({
    defaultValues: {
      title_like: "",
      tunedLLMId: "",
      labelIds: [],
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
        tunedLLMIdBackupId:
          updatePayload.tunedLLMIdBackupId === ""
            ? null
            : (updatePayload.tunedLLMIdBackupId as string | null),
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

  const handleShowShelfDrawer = (open: boolean, chatTopic?: ChatTopic) => {
    setShelfChatTopic(chatTopic);
    setShowShelfDrawer(open);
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
    handleShowShelfDrawer,
    toBeDeleteChatTopic,
    setToBeDeleteChatTopic,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfChatTopic,
  };
};

const [useChatTopic, ChatTopicProvider] = createHookedContext(useHook);
export { ChatTopicProvider, useChatTopic };
