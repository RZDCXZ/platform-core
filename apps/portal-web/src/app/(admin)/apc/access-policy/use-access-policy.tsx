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
  const [selectedPolicy, setSelectedPolicy] = useState<
    AccessPolicy | undefined
  >(undefined);
  const [currentPolicy, setCurrentPolicy] = useState<AccessPolicy | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.apc.accessPolicy.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.apc.accessPolicy.edit],
  });
  const [deletingAccessPolicy, setDeletingAccessPolicy] = useState<{
    id: string;
    displayName: string;
  } | null>(null);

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
    canDelete,
    canEdit,
  };
};

const [useAccessPolicy, AccessPolicyProvider] =
  createHookedContext(useHook);
export { useAccessPolicy, AccessPolicyProvider };
