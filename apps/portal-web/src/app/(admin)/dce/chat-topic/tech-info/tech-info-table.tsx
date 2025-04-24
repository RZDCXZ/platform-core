"use client";

import { useMemo } from "react";

import { getTechInfoColumns } from "./tech-info-columns";
import { useChatTopic } from "../use-chat-topic";
import { ChatTopicTable } from "../chat-topic-table";

export function ChatTopicTechInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateChatTopic,
    tunedLlmOptions,
  } = useChatTopic();

  const columns = useMemo(() => {
    return getTechInfoColumns({
      handleUpdate: handleUpdateChatTopic,
      canDelete,
      onDelete: showDeleteConfirm,
      tunedLlmOptions: tunedLlmOptions || [],
    });
  }, [
    canDelete,
    handleUpdateChatTopic,
    showDeleteConfirm,
    tunedLlmOptions,
  ]);

  return (<ChatTopicTable columns={columns} />);
}
