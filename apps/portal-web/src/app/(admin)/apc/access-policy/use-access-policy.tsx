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
      scopeLevel: "",
      scope: "",
    },
    pageSize,
    pageIndex,
    sorting,
  });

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
    handleEditAccessPolicy,
    canDelete,
    canEdit,
    canSync,
  };
};

const [useAccessPolicy, AccessPolicyProvider] = createHookedContext(useHook);
export { useAccessPolicy, AccessPolicyProvider };
