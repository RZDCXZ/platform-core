"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import type { SortingState, UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import { type TunedLLM } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

import {
  createChatTopicAction,
  deleteChatTopicsAction,
  updateChatTopicAction,
} from "./action";
import { createChatTopicSchema, searchDceChatTopicSchema } from "./schema";

import type {
  CreateChatTopicSchemaType,
  SearchDceChatTopicSchemaType,
} from "./schema";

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
  const router = useRouter();
  const searchParams = useSearchParams();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<ChatTopic>();
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [canView, setCanView] = useState<boolean>(false);
  const [canShelf, setCanShelf] = useState<boolean>(false);
  const [showShelfDrawer, setShowShelfDrawer] = useState<boolean>(false);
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

  const filterForm = useForm<SearchDceChatTopicSchemaType>({
    resolver: zodResolver(searchDceChatTopicSchema),
    defaultValues: {
      title_like: "",
      tunedLLMId: "",
    },
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchDceChatTopicSchemaType>(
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
      tab: searchParams.get("tab") || "base-info",
    });
    router.push(`?${queryString}`);
  });

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
      tab: searchParams.get("tab") || "base-info",
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
      tab: searchParams.get("tab") || "base-info",
    });
    router.push(`?${queryString}`);
  };

  const handleUpdateChatTopic = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const _chatTopic = chatTopics[rowIndex];
    try {
      // 处理批量更新
      const updatePayload =
        columnId === "_batch"
          ? (value as Record<string, unknown>)
          : { [columnId]: value };

      const response = await updateChatTopicAction(
        _chatTopic.id,
        updatePayload,
      );
      if (response.success) {
        toaster.success("聊天主题列表更新成功");
      } else {
        toaster.error(response.message || "聊天主题列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const createForm = useForm<CreateChatTopicSchemaType>({
    resolver: zodResolver(createChatTopicSchema),
    defaultValues: {
      title: "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const handleCreateChatTopic = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    const response = await createChatTopicAction({
      ...data,
    });
    if (response.success) {
      toaster.success("聊天主题创建成功");
      resetCreate();
      reset();
      setShowCreateModal(false);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorCreate(key as keyof CreateChatTopicSchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "聊天主题创建失败");
    }
    setIsLoading(false);
  });

  const {
    state: { user },
  } = useAuthContext();

  useEffect(() => {
    const deletePermission = checkPermission({
      requiredPermissions: [permissions.dce.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
    const editPermission = checkPermission({
      requiredPermissions: [permissions.dce.edit],
      userPermissions: user?.permissions || [],
    });
    setCanEdit(editPermission);
    const viewPermission = checkPermission({
      requiredPermissions: [permissions.dce.view],
      userPermissions: user?.permissions || [],
    });
    setCanView(viewPermission);
    const shelfPermission = checkPermission({
      requiredPermissions: [permissions.dce.shelf],
      userPermissions: user?.permissions || [],
    });
    setCanShelf(shelfPermission);
  }, [user?.permissions]);

  const showDeleteConfirm = (id?: ChatTopic["id"]) => {
    if (id) {
      setToBeDelete(chatTopics.find(({ id: cid }) => cid === id));
    } else {
      setToBeDelete(undefined);
    }
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      setIsLoading(true);
      try {
        const response = await deleteChatTopicsAction(toBeDelete.id);
        if (response.success) {
          toaster.success("聊天主题删除成功");
          setToBeDelete(undefined);
        } else {
          toaster.error(response.message || "聊天主题删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };
  const handleShowShelfDrawer = (open: boolean, chatTopic?: ChatTopic) => {
    setChatTopic(chatTopic);
    setShowShelfDrawer(open);
  };
  return {
    pageIndex,
    pageSize,
    sorting,
    total,
    filterForm,
    handleSearch,
    reset,
    tunedLlmOptions,
    chatTopics,
    handleSortChange,
    handlePageChange,
    handleUpdateChatTopic,
    createForm,
    handleCreateChatTopic,
    showCreateModal,
    setShowCreateModal,
    isLoading,
    canDelete,
    canEdit,
    canView,
    toBeDelete,
    showDeleteConfirm,
    handleDelete,
    chatTopic,
    setChatTopic,
    openDrawer,
    setOpenDrawer,
    canShelf,
    handleShowShelfDrawer,
    showShelfDrawer,
  };
};

const [useChatTopic, ChatTopicProvider] = createHookedContext(useHook);
export { ChatTopicProvider, useChatTopic };
