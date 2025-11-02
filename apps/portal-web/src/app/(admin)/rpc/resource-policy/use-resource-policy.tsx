"use client";

import { useEffect, useState } from "react";

import { useAuthContext } from "@/contexts/auth";
import { type ResourcePolicy } from "@/features/resource-policy";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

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
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canSync, setCanSync] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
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
  const {
    state: { user },
  } = useAuthContext();
  useEffect(() => {
    const deletePermission = checkPermission({
      requiredPermissions: [permissions.rpc.resourcePolicy.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
    const editPermission = checkPermission({
      requiredPermissions: [permissions.rpc.resourcePolicy.edit],
      userPermissions: user?.permissions || [],
    });
    setCanEdit(editPermission);
    const syncPermission = checkPermission({
      requiredPermissions: [permissions.rpc.resourcePolicy.sync],
      userPermissions: user?.permissions || [],
    });
    setCanSync(syncPermission);
  }, [user?.permissions]);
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
    sorting,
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
    setDeletingResourcePolicy,
    canDelete,
    canEdit,
    canSync,
  };
};

const [useResourcePolicy, ResourcePolicyProvider] =
  createHookedContext(useHook);
export { useResourcePolicy, ResourcePolicyProvider };
