"use client";

import { useEffect, useMemo, useState } from "react";

import { useAuthContext } from "@/contexts/auth";
import { type TunedLLM } from "@/features/character";
import type { Podcast } from "@/features/podcast";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tunedLlms?: TunedLLM[];
  podcasts: Podcast[];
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
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [canView, setCanView] = useState<boolean>(false);
  const [canDelete, setCanDelete] = useState<boolean>(false);

  const {
    filterForm,
    handleSearch,
    handlePageChange,
    handleSortChange,
    reset,
  } = useSearchList({
    defaultValues: {},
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

  const handleUpdate = () => {};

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
    showCreateModal,
    setShowCreateModal,
    canEdit,
    canView,
    canDelete,
    tunedLlmOptions,
    filterForm,
    handleSearch,
    reset,
    currentTab,
    toaster,
  };
};

const [usePodcast, PodcastProvider] = createHookedContext(useHook);
export { PodcastProvider, usePodcast };
