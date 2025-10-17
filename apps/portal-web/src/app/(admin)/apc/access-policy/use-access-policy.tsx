"use client";

import { useState } from "react";

import { type AccessPolicy } from "@/features/access-policy";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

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
  const [showCreateModal, setShowCreateModal] = useState(false);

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

  return {
    accessPolicies,
    total,
    ...searchList,
    toaster,
    selectedPolicy,
    setSelectedPolicy,
    showCreateModal,
    setShowCreateModal,
  };
};

const [useAccessPolicy, AccessPolicyProvider] =
  createHookedContext(useHook);
export { useAccessPolicy, AccessPolicyProvider };
