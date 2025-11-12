"use client";

import { useEffect, useRef, useState } from "react";

import type { AccessPolicyListResult } from "@/features/access-policy";
import type { ChatTopicWithAccessPolicy } from "@/features/chat-topics";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { setDisplayOrder } from "./action";
import { searchChatTopicSchema } from "./schema";

import type { SearchChatTopicSchemaType } from "./schema";

interface HookProp {
  chatTopics: ChatTopicWithAccessPolicy[];
  accessPolicies: AccessPolicyListResult[];
  characterId: string;
  characterName: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  chatTopics,
  characterId,
  characterName,
  pageSize,
  pageIndex,
  sorting,
  total,
  accessPolicies,
}: HookProp) => {
  const [chatTopicInfo, setChatTopicInfo] =
    useState<ChatTopicWithAccessPolicy>();
  const chatTopicInfoRef = useRef<HTMLDialogElement>(null);

  const [showSortChatTopicModal, setShowSortChatTopicModal] =
    useState<boolean>(false);

  const [sortList, setSortList] =
    useState<AccessPolicyListResult[]>(accessPolicies);

  const [chatTopicDetail, setChatTopicDetail] =
    useState<ChatTopicWithAccessPolicy | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  useEffect(() => {
    setSortList(accessPolicies);
  }, [accessPolicies]);

  const showChatTopicInfo = (chatTopic: ChatTopicWithAccessPolicy) => {
    chatTopicInfoRef.current?.showModal();
    setChatTopicInfo(chatTopic);
  };

  const resetSortList = () => {
    setSortList(accessPolicies);
  };

  const handleSetDisplayOrder = async () => {
    const ids = sortList.map((item) => item.id ?? "");
    await setDisplayOrder(ids, characterId);
    setShowSortChatTopicModal(false);
  };

  const searchList = useSearchList<SearchChatTopicSchemaType>({
    defaultValues: {
      id: "",
      title_like: "",
      status: undefined,
    },
    schema: searchChatTopicSchema,
    pageSize,
    pageIndex,
    sorting,
  });
  const showChatTopicDetail = (chatTopic: ChatTopicWithAccessPolicy) => {
    setChatTopicDetail(chatTopic);
    setShowDetailDialog(true);
  };
  const hideChatTopicDetail = () => {
    setChatTopicDetail(null);
    setShowDetailDialog(false);
  };
  return {
    ...searchList,
    characterName,
    characterId,
    chatTopics,
    sortList,
    setSortList,
    total,
    pageIndex,
    pageSize,
    sorting,
    chatTopicInfoRef,
    showChatTopicInfo,
    chatTopicInfo,
    resetSortList,
    handleSetDisplayOrder,
    showSortChatTopicModal,
    setShowSortChatTopicModal,
    chatTopicDetail,
    showDetailDialog,
    showChatTopicDetail,
    hideChatTopicDetail,
  };
};

const [useChatTopic, ChatTopicProvider] = createHookedContext(useHook);
export { ChatTopicProvider, useChatTopic };
