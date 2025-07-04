"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "@repo/ts-utils/dayjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import type { SortingState } from "@/components/data-table";
import { type TableInstaceProps } from "@/components/data-table/data-table";
import { useAuthContext } from "@/contexts/auth";
import type { ChatTopicWithAccessPolicy } from "@/features/chat-topics";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { permissions, checkPermission } from "@/lib/route";

import { setAccessPolicyInCharacters, setDisplayOrder } from "./action";
import { searchChatTopicSchema } from "./schema";

import type { SearchChatTopicSchemaType } from "./schema";
import type { AccessPolicyListResult } from "@haivivi/pal-sdk-ts-fetch";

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
  const router = useRouter();
  const searchParams = useSearchParams();

  const [chatTopicInfo, setChatTopicInfo] =
    useState<ChatTopicWithAccessPolicy>();
  const [showAccessPolicyOptionModal, setShowAccessPolicyOptionModal] =
    useState<boolean>(false);
  const chatTopicInfoRef = useRef<HTMLDialogElement>(null);
  const [showAllAccessPolicyOptionModal, setShowAllAccessPolicyOptionModal] =
    useState<boolean>(false);
  const [showBatchProgressModal, setShowBatchProgressModal] = useState(false);
  const [showSortChatTopicModal, setShowSortChatTopicModal] =
    useState<boolean>(false);
  const [amount, setAmount] = useState(0);
  const [sortList, setSortList] =
    useState<AccessPolicyListResult[]>(accessPolicies);
  const [isAllListed, setIsAllListed] = useState<boolean>(false);
  const [isAllUnlisted, setIsAllUnlisted] = useState<boolean>(false);

  const [listedCount, setListedCount] = useState<number>(0);
  const [canPublish, setCanPublish] = useState<boolean>(false);

  useEffect(() => {
    const listed = chatTopics.filter((char) => char.accessPolicy).length;
    const unlisted = chatTopics.filter((char) => !char.accessPolicy).length;

    setListedCount(listed);
    setIsAllListed(listed === chatTopics.length || !chatTopics.length);
    setIsAllUnlisted(unlisted === chatTopics.length || !chatTopics.length);
  }, [chatTopics]);
  useEffect(() => {
    setSortList(accessPolicies);
  }, [accessPolicies]);

  const {
    state: { user },
  } = useAuthContext();
  useEffect(() => {
    const requiredPermissions = [permissions.cdcc.publish];
    const userRoles = user?.permissions ?? [];
    const hasPermission = checkPermission({
      requiredPermissions,
      userPermissions: userRoles,
    });
    setCanPublish(hasPermission);
  }, [user]);
  const tableInstance =
    useRef<TableInstaceProps<ChatTopicWithAccessPolicy>>(null);

  const [batchOperationType, setBatchOperationType] = useState<
    "put" | "remove" | undefined
  >(undefined);

  const showChatTopicInfo = (chatTopic: ChatTopicWithAccessPolicy) => {
    chatTopicInfoRef.current?.showModal();
    setChatTopicInfo(chatTopic);
  };

  const showAccessPolicyOperation = (chatTopic?: ChatTopicWithAccessPolicy) => {
    if (!canPublish) {
      return;
    }
    if (chatTopic) {
      setChatTopicInfo(chatTopic);
      setShowAccessPolicyOptionModal(true);
    } else {
      setChatTopicInfo(undefined);
      setShowAccessPolicyOptionModal(false);
    }
  };

  const resetSortList = () => {
    setSortList(accessPolicies);
  };

  const showAllAccessPolicyOperation = (operation?: "put" | "remove") => {
    if (operation) {
      setAmount(tableInstance.current?.table.getRowModel().rows.length ?? 0);
      setBatchOperationType(operation);
      setShowAllAccessPolicyOptionModal(true);
    } else {
      setAmount(0);
      setBatchOperationType(undefined);
      setShowAllAccessPolicyOptionModal(false);
    }
  };

  const handleSetPolicy = async () => {
    if (!chatTopicInfo) {
      return;
    }
    await setAccessPolicyInCharacters(chatTopicInfo, characterId);
    showAccessPolicyOperation();
  };

  const handleSetDisplayOrder = async () => {
    const ids = sortList.map((item) => item.id ?? "");
    await setDisplayOrder(ids, characterId);
    setShowSortChatTopicModal(false);
  };

  const handleSetAllPolicies = () => {
    setShowAllAccessPolicyOptionModal(false);
    setShowBatchProgressModal(true);
  };

  const executeBatchOperation = () => {
    const currentPageData = tableInstance.current
      ? tableInstance.current.table
          .getRowModel()
          .rows.map((row) => row.original)
      : [];

    if (!currentPageData.length || !batchOperationType) {
      return { items: [], processItem: async () => {} };
    }

    const chatTopicsToProcess =
      batchOperationType === "put"
        ? currentPageData.filter((chatTopic) => !chatTopic.accessPolicy)
        : currentPageData.filter((chatTopic) => chatTopic.accessPolicy);

    // 固定基准时间，确保批量操作中的时间戳稳定
    const baseTime = dayjs().unix();

    return {
      items: chatTopicsToProcess,
      processItem: async (item: unknown, index: number) => {
        const chatTopic = item as ChatTopicWithAccessPolicy;
        // 传递计算好的 displayOrder，排序在前的更大
        await setAccessPolicyInCharacters(
          chatTopic,
          characterId,
          baseTime - index / 1000,
        );
      },
    };
  };

  const closeBatchOperation = () => {
    setShowBatchProgressModal(false);
    setBatchOperationType(undefined);
    setAmount(0);
  };

  const cancelBatchOperation = () => {
    setBatchOperationType(undefined);
    setShowAllAccessPolicyOptionModal(false);
  };

  const statusOptions = [
    {
      label: "已上架",
      value: "put",
    },
    {
      label: "已下架",
      value: "remove",
    },
  ];

  const filterForm = useForm<SearchChatTopicSchemaType>({
    resolver: zodResolver(searchChatTopicSchema),
    defaultValues: {
      id: "",
      title_like: "",
      status: undefined,
    },
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchChatTopicSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);

  const handleSearch = handleSubmit((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  });
  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`?${queryString}`);
  };

  return {
    characterName,
    chatTopics,
    sortList,
    setSortList,
    statusOptions,
    reset,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    chatTopicInfoRef,
    showChatTopicInfo,
    chatTopicInfo,
    showAccessPolicyOptionModal,
    showAccessPolicyOperation,
    handleSetPolicy,
    handleSetAllPolicies,
    showAllAccessPolicyOperation,
    showAllAccessPolicyOptionModal,
    batchOperationType,
    tableInstance,
    amount,
    showSortChatTopicModal,
    setShowSortChatTopicModal,
    resetSortList,
    handleSetDisplayOrder,
    isAllListed,
    isAllUnlisted,
    listedCount,
    canPublish,
    filterForm,
    showBatchProgressModal,
    closeBatchOperation,
    cancelBatchOperation,
    executeBatchOperation,
  };
};

const [useChatTopic, ChatTopicProvider] = createHookedContext(useHook);
export { ChatTopicProvider, useChatTopic };
