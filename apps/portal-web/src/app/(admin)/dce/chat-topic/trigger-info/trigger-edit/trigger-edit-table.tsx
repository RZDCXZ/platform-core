"use client";

import { ControlledDataTable } from "@repo/ui/data-table";
import { useMemo } from "react";
import { useChatTopic } from "../../use-chat-topic";
import { useTrigger } from "@/app/(admin)/dce/chat-topic/trigger-info/use-trigger";
import { getTriggerEditColumns } from "./trigger-column";

export const TriggerEditTable = () => {
  const { canDelete } = useChatTopic();
  const { handleUpdateTrigger, showDeleteConfirm, triggers, isLoading } =
    useTrigger();
  const columns = useMemo(() => {
    return getTriggerEditColumns({
      handleUpdate: handleUpdateTrigger,
      onDelete: showDeleteConfirm,
      canDelete,
    });
  }, [canDelete, handleUpdateTrigger, showDeleteConfirm]);

  return (
    <div className="flex-1 overflow-auto">
      <ControlledDataTable
        className="h-full"
        columns={columns}
        data={triggers}
        loading={isLoading}
        showPagination={false}
      />
    </div>
  );
};
