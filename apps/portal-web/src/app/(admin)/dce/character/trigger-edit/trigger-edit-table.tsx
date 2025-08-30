"use client";

import { useMemo } from "react";

import { useTrigger } from "@/app/(admin)/dce/character/use-trigger";
import { ControlledDataTable } from "@/components/data-table";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { getTriggerEditColumns } from "./trigger-column";

export function TriggerEditTable() {
  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const {
    handleUpdateTrigger,
    showDeleteConfirm,
    triggerOptions,
    triggers,
    handleUpdateWebsiteSettingInfo,
  } = useTrigger();

  const columns = useMemo(
    () =>
      getTriggerEditColumns({
        handleUpdate: handleUpdateTrigger,
        triggerOptions,
        onDelete: showDeleteConfirm,
        canDelete,
        handleUpdateWebsiteSettingInfo,
      }),
    [
      canDelete,
      handleUpdateTrigger,
      showDeleteConfirm,
      triggerOptions,
      handleUpdateWebsiteSettingInfo,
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
