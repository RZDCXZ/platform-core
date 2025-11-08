"use client";

import { useState } from "react";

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
  const [toBeDelete, setToBeDelete] = useState<Message>();

  const searchList = useSearchList<SearchMessageSchemaType>({
    defaultValues: {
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

  const showDeleteConfirm = (id?: Message["id"]) => {
    if (!id) {
      setToBeDelete(undefined);
    } else {
      const messageToDelete = messages.find((m) => m.id === id);
      setToBeDelete(messageToDelete);
    }
  };

  return {
    ...searchList,
    messages,
    total,
    toBeDelete,
    showDeleteConfirm,
  };
};

const [useMessages, MessagesProvider] = createHookedContext(useHook);
export { useMessages, MessagesProvider };
