"use client";

import { type ResourcePolicy } from "@/features/resource-policy";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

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
  const searchList = useSearchList({
    defaultValues: {},
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    resourcePolicies,
    total,
    ...searchList,
  };
};

const [useResourcePolicy, ResourcePolicyProvider] =
  createHookedContext(useHook);
export { useResourcePolicy, ResourcePolicyProvider };
