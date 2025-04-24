"use client";

import { useMemo } from "react";

import { getBaseInfoColumns } from "./base-info-columns";
import { useChatTopic } from "../use-chat-topic";
import { ChatTopicTable } from "../chat-topic-table";

export function ChatTopicBaseInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateChatTopic,
  } = useChatTopic();

  const columns = useMemo(() => {
      return getBaseInfoColumns({
        handleUpdate: handleUpdateChatTopic,
        canDelete,
        onDelete: showDeleteConfirm,
      });
  }, [
    canDelete,
    handleUpdateChatTopic,
    showDeleteConfirm,
  ]);

  return (<ChatTopicTable columns={columns} />);
}
