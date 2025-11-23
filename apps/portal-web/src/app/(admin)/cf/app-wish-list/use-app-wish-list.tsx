"use client";

import { Feedback } from "@/features/feedback/type";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchAppWishListSchema, SearchAppWishListSchemaType } from "./schema";

interface HookProp {
  appWishLists: Feedback[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  appWishLists,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList<SearchAppWishListSchemaType>({
    defaultValues: {
      uid: "",
      createAt: {
        start: null,
        end: null,
      },
    },
    schema: searchAppWishListSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    appWishLists,
    total,
  };
};

const [useAppWishList, AppWishListProvider] = createHookedContext(useHook);
export { AppWishListProvider, useAppWishList };

