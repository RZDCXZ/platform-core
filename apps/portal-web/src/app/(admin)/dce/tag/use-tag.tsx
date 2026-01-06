"use client";

import { Tag } from "@/features/tag";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchTagSchema, type SearchTagSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tags: Tag[];
}

const useHook = ({ pageSize, pageIndex, sorting, total, tags }: HookProp) => {
  const searchList = useSearchList<SearchTagSchemaType>({
    defaultValues: {
      name_like: "",
    },
    schema: searchTagSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    tags,
    total,
  };
};

const [useTag, TagProvider] = createHookedContext(useHook);
export { TagProvider, useTag };
