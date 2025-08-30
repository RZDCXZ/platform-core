"use client";

import { useMemo } from "react";

import { useTrigger } from "@/app/(admin)/dce/chat-topic/use-trigger";
import { ControlledDataTable } from "@/components/data-table";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { getTriggerEditColumns } from "./trigger-column";

export function TriggerEditTable() {
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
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
