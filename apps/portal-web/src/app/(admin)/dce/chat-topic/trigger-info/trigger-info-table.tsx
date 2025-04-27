"use client";

import { useMemo } from "react";

import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { ChatTopicTable } from "../chat-topic-table";
import { getTriggerInfoColumns } from "./trigger-info-columns";

export function TriggerInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateChatTopic,
    setChatTopic,
    setOpenDrawer,
  } = useChatTopic();

  const columns = useMemo(() => {
    return getTriggerInfoColumns({
      handleUpdate: handleUpdateChatTopic,
      canDelete,
      onDelete: showDeleteConfirm,
      setChatTopic,
      setOpenDrawer,
    });
  }, [canDelete, handleUpdateChatTopic, showDeleteConfirm]);

  return <ChatTopicTable columns={columns} />;
}
