"use client";

import { useState } from "react";

import { Plan } from "@/features/plan";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchPlanSchema, type SearchPlanSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  plans: Plan[];
}

const useHook = ({
  pageSize,
  pageIndex,
  sorting,
  total,
  plans,
}: HookProp) => {
  // 创建模态框状态
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const searchList = useSearchList<SearchPlanSchemaType>({
    defaultValues: {
      name_like: "",
      channels: "",
      type: "",
      period: "",
    },
    schema: searchPlanSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    plans,
    total,
    showCreateDialog,
    setShowCreateDialog,
  };
};

const [usePlan, PlanProvider] = createHookedContext(useHook);
export { PlanProvider, usePlan };

