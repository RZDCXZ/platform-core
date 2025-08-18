"use client";

import type { Message } from "@/features/message";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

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
  const searchList = useSearchList<Record<string, never>>({
    defaultValues: {},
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
