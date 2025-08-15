"use client";

import { useState } from "react";

import { type ResourcePolicy } from "@/features/resource-policy";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

interface HookProps {
  resourcePolicies: ResourcePolicy[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  resourcePolicies,
  total,
  pageSize,
  sorting,
  pageIndex,
}: HookProps) => {
  const toaster = useToast();
  const [currentPolicy, setCurrentPolicy] = useState<ResourcePolicy | null>(
    null,
  );
  const [showSyncDialog, setShowSyncDialog] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingResourcePolicy, setDeletingResourcePolicy] = useState<{
    id: string;
    displayName: string;
  } | null>(null);
  const searchList = useSearchList({
    defaultValues: {
      scope: "",
      resourceType: "",
      resource: "",
    },
    pageSize,
    pageIndex,
    sorting,
  });
  const handleDeleteResourcePolicy = (id: string, displayName: string) => {
    setDeletingResourcePolicy({ id, displayName: displayName });
    setShowDeleteModal(true);
  };
  // 编辑处理函数
  const handleEditResourcePolicy = (resourcePolicy: ResourcePolicy) => {
    setCurrentPolicy(resourcePolicy);
    setShowEditModal(true);
  };

  return {
    resourcePolicies,
    total,
    ...searchList,
    showSyncDialog,
    setShowSyncDialog,
    currentPolicy,
    setCurrentPolicy,
    showCreateModal,
    setShowCreateModal,
    showEditModal,
    setShowEditModal,
    toaster,
    handleDeleteResourcePolicy,
    handleEditResourcePolicy,
    showDeleteModal,
    setShowDeleteModal,
    deletingResourcePolicy,
    setDeletingResourcePolicy
  };
};

const [useResourcePolicy, ResourcePolicyProvider] =
  createHookedContext(useHook);
export { useResourcePolicy, ResourcePolicyProvider };
