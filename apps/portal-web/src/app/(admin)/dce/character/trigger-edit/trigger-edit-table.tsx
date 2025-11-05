"use client";

import { useMemo, useState } from "react";

import { useTrigger } from "@/app/(admin)/dce/character/use-trigger";
import { TriggerWebsiteSettingModal } from "@/app/(admin)/dce/components/trigger-website-setting-cell";
import { ControlledDataTable } from "@/components/data-table";
import { type Trigger } from "@/features/trigger";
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

  // 弹窗状态管理
  const [modalState, setModalState] = useState<{
    open: boolean;
    trigger: Trigger | null;
    mode: "view" | "edit";
  }>({
    open: false,
    trigger: null,
    mode: "edit",
  });

  const handleWebsiteSettingEdit = (trigger: Trigger) => {
    setModalState({
      open: true,
      trigger,
      mode: "edit",
    });
  };

  const handleWebsiteSettingView = (trigger: Trigger) => {
    setModalState({
      open: true,
      trigger,
      mode: "view",
    });
  };

  const handleModalClose = () => {
    setModalState({
      open: false,
      trigger: null,
      mode: "edit",
    });
  };

  const columns = useMemo(
    () =>
      getTriggerEditColumns({
        handleUpdate: handleUpdateTrigger,
        triggerOptions,
        onDelete: showDeleteConfirm,
        canDelete,
        onWebsiteSettingEdit: handleWebsiteSettingEdit,
        onWebsiteSettingView: handleWebsiteSettingView,
      }),
    [
      canDelete,
      handleUpdateTrigger,
      showDeleteConfirm,
      triggerOptions,
    ],
  );

  return (
    <>
      <div className="flex-1 overflow-auto px-4">
        <ControlledDataTable
          className="bg-card border-border h-full rounded-lg border-[0.5px]"
          columns={columns}
          data={triggers}
          tableScroll={false}
          context={{ disableEdit: !canEdit }}
          showPagination={false}
        />
      </div>

      <TriggerWebsiteSettingModal
        trigger={modalState.trigger}
        mode={modalState.mode}
        open={modalState.open}
        onOpenChange={handleModalClose}
        onUpdate={handleUpdateWebsiteSettingInfo}
      />
    </>
  );
}
