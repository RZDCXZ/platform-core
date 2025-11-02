"use client";

import type { Leads } from "@/features/website-content";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchLeadsSchema, SearchLeadsSchemaType } from "./schema";

interface HookProps {
  leads: Leads[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({ leads, pageIndex, pageSize, sorting, total }: HookProps) => {
  const searchList = useSearchList<SearchLeadsSchemaType>({
    defaultValues: {
      email: "",
      createAt: {
        start: null,
        end: null,
      },
    },
    schema: searchLeadsSchema,
    pageIndex,
    pageSize,
    sorting,
  });

  return {
    ...searchList,
    leads,
    total,
  };
};

const [useLeads, LeadsProvider] = createHookedContext(useHook);

export { useLeads, LeadsProvider };
