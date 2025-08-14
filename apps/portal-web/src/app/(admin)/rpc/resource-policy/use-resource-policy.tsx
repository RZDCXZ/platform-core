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
    toaster
  };
};

const [useResourcePolicy, ResourcePolicyProvider] =
  createHookedContext(useHook);
export { useResourcePolicy, ResourcePolicyProvider };
