"use client";

import { useMemo } from "react";

import { useTrigger } from "@/app/(admin)/dce/chat-topic/trigger-info/use-trigger";
import { useChatTopic } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { ControlledDataTable } from "@/components/data-table";

import { getTriggerEditColumns } from "./trigger-column";

export function TriggerEditTable() {
  const { canDelete, canEdit } = useChatTopic();
  const {
    handleUpdateTrigger,
    showDeleteConfirm,
    triggers,
    handleUpdateWebsiteSettingInfo,
  } = useTrigger();
  const columns = useMemo(
    () =>
      getTriggerEditColumns({
        handleUpdate: handleUpdateTrigger,
        onDelete: showDeleteConfirm,
        canDelete,
        handleUpdateWebsiteSettingInfo,
      }),
    [
      canDelete,
      handleUpdateTrigger,
      handleUpdateWebsiteSettingInfo,
      showDeleteConfirm,
    ],
  );

  return (
    <div className="flex-1 overflow-auto px-6">
      <ControlledDataTable
        className="bg-card border-border h-full rounded-lg border-[0.5px]"
        columns={columns}
        data={triggers}
        tableScroll={false}
        context={{ disableEdit: !canEdit }}
        showPagination={false}
      />
    </div>
  );
}
