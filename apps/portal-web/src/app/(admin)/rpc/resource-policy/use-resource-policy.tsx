"use client";

import { type ResourcePolicy } from "@/features/resource-policy";
import { createHookedContext } from "@/hooks/create-hooked-context";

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
  return { resourcePolicies, total, pageSize, sorting, pageIndex };
};

const [useResourcePolicy, ResourcePolicyProvider] = createHookedContext(useHook);
export { useResourcePolicy, ResourcePolicyProvider };
