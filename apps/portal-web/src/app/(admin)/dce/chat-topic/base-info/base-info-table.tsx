"use client";

import { useMemo } from "react";

import { ChatTopicTable } from "@/app/(admin)/dce/chat-topic/chat-topic-table";
import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";

import { getBaseInfoColumns } from "./base-info-columns";

export function ChatTopicBaseInfoTable() {
  const { showDeleteConfirm, canDelete, canEdit, handleUpdateChatTopic } =
    useChatTopic();

  const columns = useMemo(
    () =>
      getBaseInfoColumns({
        handleUpdate: handleUpdateChatTopic,
        canDelete,
        canEdit,
        onDelete: showDeleteConfirm,
      }),
    [canDelete, canEdit, handleUpdateChatTopic, showDeleteConfirm],
  );

  return <ChatTopicTable columns={columns} />;
}
