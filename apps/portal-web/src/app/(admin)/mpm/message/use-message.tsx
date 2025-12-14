"use client";

import { useSearchParams } from "next/navigation";

import type { Message } from "@/features/push/message";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchMessageSchema, SearchMessageSchemaType } from "./schema";

interface HookProp {
  messages: Message[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  messages,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchParams = useSearchParams();
  const projectKey = searchParams.get("key") ?? "";

  const searchList = useSearchList<SearchMessageSchemaType>({
    defaultValues: {
      key: projectKey,
      title_like: "",
      tags: "",
      createAt: {
        start: null,
        end: null,
      },
      messageStatus: [],
    },
    schema: searchMessageSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    messages,
    total,
  };
};

const [useMessages, MessagesProvider] = createHookedContext(useHook);
export { useMessages, MessagesProvider };
