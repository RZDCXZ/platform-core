"use client";

import { useMemo } from "react";

import { ChatTopicTable } from "@/app/(admin)/dce/chat-topic/chat-topic-table";
import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";

import { getTechInfoColumns } from "./tech-info-columns";

export function ChatTopicTechInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateChatTopic,
    tunedLlmOptions,
  } = useChatTopic();

  const columns = useMemo(
    () =>
      getTechInfoColumns({
        handleUpdate: handleUpdateChatTopic,
        canDelete,
        onDelete: showDeleteConfirm,
        tunedLlmOptions: tunedLlmOptions || [],
      }),
    [canDelete, handleUpdateChatTopic, showDeleteConfirm, tunedLlmOptions],
  );

  return <ChatTopicTable columns={columns} />;
}
