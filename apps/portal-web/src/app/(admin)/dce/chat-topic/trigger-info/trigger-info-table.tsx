"use client";

import { useMemo } from "react";

import { ChatTopicTable } from "@/app/(admin)/dce/chat-topic/chat-topic-table";
import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";

import { getTriggerInfoColumns } from "./trigger-info-columns";

export function TriggerInfoTable() {
  const {
    showDeleteConfirm,
    canDelete,
    handleUpdateChatTopic,
    setChatTopic,
    setOpenDrawer,
  } = useChatTopic();

  const columns = useMemo(
    () =>
      getTriggerInfoColumns({
        handleUpdate: handleUpdateChatTopic,
        canDelete,
        onDelete: showDeleteConfirm,
        setChatTopic,
        setOpenDrawer,
      }),
    [
      canDelete,
      handleUpdateChatTopic,
      setChatTopic,
      setOpenDrawer,
      showDeleteConfirm,
    ],
  );

  return <ChatTopicTable columns={columns} />;
}
