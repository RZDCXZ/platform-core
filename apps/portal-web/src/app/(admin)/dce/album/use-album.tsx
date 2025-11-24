"use client";

import { useSearchParams } from "next/navigation";

import { Album } from "@/features/album";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchAlbumSchema, type SearchAlbumSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  albums: Album[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  albums,
}: HookProp) => {
  const searchParams = useSearchParams();
  const currentTab = searchParams?.get("tab") || "base-info";

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchAlbumSchemaType>({
    defaultValues: {
      title_like: "",
    },
    schema: searchAlbumSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  return {
    ...searchList,
    total,
    albums,
    currentTab,
  };
};

const [useAlbum, AlbumProvider] = createHookedContext(useHook);
export { AlbumProvider, useAlbum };

