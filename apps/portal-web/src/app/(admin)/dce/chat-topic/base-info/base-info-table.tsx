"use client";

import { useMemo } from "react";

import { ChatTopicTable } from "@/app/(admin)/dce/chat-topic/chat-topic-table";
import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";

import { getBaseInfoColumns } from "./base-info-columns";

export function ChatTopicBaseInfoTable() {
  const { showDeleteConfirm, canDelete, handleUpdateChatTopic } =
    useChatTopic();

  const columns = useMemo(
    () =>
      getBaseInfoColumns({
        handleUpdate: handleUpdateChatTopic,
        canDelete,
        onDelete: showDeleteConfirm,
      }),
    [canDelete, handleUpdateChatTopic, showDeleteConfirm],
  );

  return <ChatTopicTable columns={columns} />;
}
