"use client";

import { useState } from "react";

import { type AccessPolicy } from "@/features/access-policy";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

interface HookProps {
  accessPolicies: AccessPolicy[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  accessPolicies,
  total,
  pageSize,
  sorting,
  pageIndex,
}: HookProps) => {
  const toaster = useToast();
  // 查看详情相关状态
  const [selectedPolicy, setSelectedPolicy] = useState<
    AccessPolicy | undefined
  >(undefined);
  // 当前策略（编辑、同步共用）
  const [currentPolicy, setCurrentPolicy] = useState<AccessPolicy | null>(null);
  // 创建模态框状态
  const [showCreateModal, setShowCreateModal] = useState(false);
  // 编辑模态框状态
  const [showEditModal, setShowEditModal] = useState(false);
  // 删除模态框状态
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingAccessPolicy, setDeletingAccessPolicy] = useState<{
    id: string;
    displayName: string;
  } | null>(null);
  // 同步对话框状态
  const [showSyncDialog, setShowSyncDialog] = useState(false);

  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.apc.accessPolicy.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.apc.accessPolicy.edit],
  });
  const { hasPermission: canSync } = usePermission({
    requiredPermissions: [permissions.apc.accessPolicy.sync],
  });

  const searchList = useSearchList({
    defaultValues: {
      resourceType: "",
      resource: "",
      scopes: [],
    },
    pageSize,
    pageIndex,
    sorting,
  });

  const handleDeleteAccessPolicy = (id: string, displayName: string) => {
    setDeletingAccessPolicy({ id, displayName: displayName });
    setShowDeleteModal(true);
  };

  const handleEditAccessPolicy = (accessPolicy: AccessPolicy) => {
    setCurrentPolicy(accessPolicy);
    setShowEditModal(true);
  };

  return {
    accessPolicies,
    total,
    ...searchList,
    toaster,
    selectedPolicy,
    setSelectedPolicy,
    currentPolicy,
    setCurrentPolicy,
    showCreateModal,
    setShowCreateModal,
    showEditModal,
    setShowEditModal,
    showDeleteModal,
    setShowDeleteModal,
    deletingAccessPolicy,
    setDeletingAccessPolicy,
    handleDeleteAccessPolicy,
    handleEditAccessPolicy,
    showSyncDialog,
    setShowSyncDialog,
    canDelete,
    canEdit,
    canSync,
  };
};

const [useAccessPolicy, AccessPolicyProvider] = createHookedContext(useHook);
export { useAccessPolicy, AccessPolicyProvider };
