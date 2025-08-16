"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { useEffect, useMemo, useState } from "react";

import type { UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import { type TunedLLM } from "@/features/character";
import type { PodcastWithAccessPolicy } from "@/features/podcast";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

import { updatePodcastAction } from "./action";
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
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingPodcast, setDeletingPodcast] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [canView, setCanView] = useState<boolean>(false);
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canShelf, setCanShelf] = useState<boolean>(false);
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfPodcast, setShelfPodcast] = useState<
    PodcastWithAccessPolicy | undefined
  >(undefined);

  const {
    filterForm,
    handleSearch,
    handlePageChange,
    handleSortChange,
    reset,
  } = useSearchList<SearchPodcastSchemaType>({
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

  const handleUpdate = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const _podcast = podcasts[rowIndex];
    try {
      let updatePayload: Record<string, unknown>;

      if (columnId === "_batch") {
        updatePayload = value as Record<string, unknown>;
      } else {
        // 使用 lodash.set 处理嵌套字段更新
        updatePayload = {};
        lodash.set(updatePayload, columnId, value);
      }

      const response = await updatePodcastAction(_podcast.id, updatePayload);
      if (response.success) {
        toaster.success("播客列表更新成功");
      } else {
        toaster.error(response.message || "播客列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePodcast = (podcastId: string, podcastTitle: string) => {
    setDeletingPodcast({ id: podcastId, title: podcastTitle });
    setShowDeleteModal(true);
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

  const {
    state: { user },
  } = useAuthContext();

  useEffect(() => {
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
    const deletePermission = checkPermission({
      requiredPermissions: [permissions.dce.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
    const shelfPermission = checkPermission({
      requiredPermissions: [permissions.dce.shelf],
      userPermissions: user?.permissions || [],
    });
    setCanShelf(shelfPermission);
  }, [user?.permissions]);

  return {
    pageIndex,
    pageSize,
    sorting,
    total,
    podcasts,
    handleSortChange,
    handlePageChange,
    handleUpdate,
    handleDeletePodcast,
    showCreateModal,
    setShowCreateModal,
    showDeleteModal,
    setShowDeleteModal,
    deletingPodcast,
    setDeletingPodcast,
    canEdit,
    canView,
    canDelete,
    canShelf,
    showShelfDrawer,
    shelfPodcast,
    handleShowShelfDrawer,
    tunedLlmOptions,
    filterForm,
    handleSearch,
    reset,
    currentTab,
    toaster,
    isLoading,
  };
};

const [usePodcast, PodcastProvider] = createHookedContext(useHook);
export { PodcastProvider, usePodcast };
