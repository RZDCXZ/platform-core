"use client";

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
  const searchList = useSearchList<SearchPlanSchemaType>({
    defaultValues: {},
    schema: searchPlanSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    plans,
    total,
  };
};

const [usePlan, PlanProvider] = createHookedContext(useHook);
export { PlanProvider, usePlan };

