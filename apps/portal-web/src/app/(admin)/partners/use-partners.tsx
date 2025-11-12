"use client";

import { type Partner } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

interface HookProp {
  partners: Partner[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  partners,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList({
    defaultValues: {},
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    partners,
    handlePageChange: searchList.handlePageChange,
    handleSortChange: searchList.handleSortChange,
    total,
    pageIndex: searchList.pageIndex,
    pageSize: searchList.pageSize,
    sorting: searchList.sorting,
  };
};

const [usePartners, PartnersProvider] = createHookedContext(useHook);
export { usePartners, PartnersProvider };
