"use client";

import type { UserFigurineToken } from "@/features/user-figurine-tokens";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

interface HookProp {
  ufts: UserFigurineToken[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({ ufts, pageSize, pageIndex, sorting, total }: HookProp) => {
  const searchList = useSearchList({
    defaultValues: {},
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    ufts,
    total,
  };
};

const [useUft, UftProvider] = createHookedContext(useHook);
export { useUft, UftProvider };
